import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";
import { recordLedgerEvent } from "../services/ledgerService.js";

export const attendanceRouter = express.Router();

attendanceRouter.get("/", async (req, res) => {
  let { class_id, student_id } = req.query;
  if (req.user && req.user.role === "Student") {
    const db = await getDb();
    const s = await db.collection("Students").findOne({ user_id: req.user.id }, { projection: { _id: 1 } });
    if (!s) return res.json([]);
    student_id = s._id;
  }
  try {
    const db = await getDb();
    const filter = {};
    if (class_id) filter.class_id = Number(class_id);
    if (student_id) filter.student_id = Number(student_id);
    const rows = await db.collection("Attendance").find(filter).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list attendance", error: e.message });
  }
});

attendanceRouter.post(
  "/",
  body("student_id").isInt(),
  body("class_id").isInt(),
  body("date").isISO8601(),
  body("status").isIn(["Present", "Absent", "Late", "Excused"]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { student_id, class_id, date, status, reason } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Attendance").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Attendance").insertOne({
        _id: nextId,
        id: nextId,
        student_id: Number(student_id),
        class_id: Number(class_id),
        date: new Date(date),
        status,
        created_at: new Date(),
      });

      // SATL: record attendance summary event per record
      recordLedgerEvent("AttendanceSummary", student_id, {
        attendance_id: nextId,
        action: "create",
        class_id,
        date,
        status,
        reason: reason || "Standard administrative update",
        changed_by: req.user ? req.user.role : "Unknown"
      });

      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create attendance", error: e.message });
    }
  }
);

attendanceRouter.put(
  "/:id",
  body("status").optional().isIn(["Present", "Absent", "Late", "Excused"]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { status, reason } = req.body;
    try {
      const attendanceId = req.params.id;
      const db = await getDb();
      const aid = Number(attendanceId);
      const before = await db.collection("Attendance").findOne({ _id: aid });

      const $set = {};
      if (status !== undefined) $set.status = status;
      if (Object.keys($set).length) {
        await db.collection("Attendance").updateOne({ _id: aid }, { $set });
      }

      const after = await db.collection("Attendance").findOne({ _id: aid });

      if (after) {
        recordLedgerEvent("AttendanceSummary", after.student_id, {
          attendance_id: attendanceId,
          action: "update",
          before: before || null,
          after,
          reason: reason || "Standard administrative update",
          changed_by: req.user ? req.user.role : "Unknown"
        });
      }

      res.json({ message: "Attendance updated" });
    } catch (e) {
      res.status(500).json({ message: "Failed to update attendance", error: e.message });
    }
  }
);

attendanceRouter.delete("/:id", async (req, res) => {
  try {
    const attendanceId = req.params.id;
    const db = await getDb();
    const aid = Number(attendanceId);
    const row = await db.collection("Attendance").findOne({ _id: aid });
    await db.collection("Attendance").deleteOne({ _id: aid });

    if (row) {
      recordLedgerEvent("AttendanceSummary", row.student_id, {
        attendance_id: attendanceId,
        action: "delete",
        before: row,
      });
    }

    res.json({ message: "Attendance deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete attendance", error: e.message });
  }
});

