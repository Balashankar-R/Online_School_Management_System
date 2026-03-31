import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";
import { recordLedgerEvent } from "../services/ledgerService.js";
import crypto from "crypto";

export const studentRouter = express.Router();

const generateProfileHash = (student) => {
  const data = `${student.id}-${student.first_name}-${student.last_name}-H@shS@lt2026`;
  return crypto.createHash("sha256").update(data).digest("hex");
};

studentRouter.get("/", async (req, res) => {
  try {
    const db = await getDb();

    if (req.user && req.user.role === "Student") {
      const student = await db.collection("Students").findOne({ user_id: req.user.id });
      if (!student) return res.json([]);
      return res.json([student]);
    }

    const rows = await db.collection("Students").find({}).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list students", error: e.message });
  }
});

studentRouter.get("/profile-hash/:hash", async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.collection("Students").find({}).toArray();
    const match = rows.find((s) => generateProfileHash(s) === req.params.hash);
    if (!match) return res.status(404).json({ message: "No student found for this hash" });
    
    // Fetch overview data for the verified portfolio
    const sid = match.id ?? match._id;
    const grades = await db.collection("Grades").find({ student_id: sid }).toArray();
    const attendance = await db.collection("Attendance").find({ student_id: sid }).toArray();
    
    const attRate = attendance.length ? Math.round((attendance.filter((a) => a.status === 'Present').length / attendance.length) * 100) : 0;
    const avgGrade = grades.length ? Math.round(grades.reduce((sum, g) => sum + Number(g.marks_obtained || 0), 0) / grades.length * 10) / 10 : 0;

    res.json({
      student: match,
      stats: {
        attendanceRate: attRate,
        avgGrade: avgGrade,
        totalAssignments: grades.length,
      },
      recentGrades: grades.slice(0, 5),
    });
  } catch (e) {
    res.status(500).json({ message: "Verification failed", error: e.message });
  }
});
studentRouter.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const id = Number(req.params.id);
    const student = await db.collection("Students").findOne({ _id: id });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (e) {
    res.status(500).json({ message: "Failed to get student", error: e.message });
  }
});

studentRouter.get("/:id/profile-hash", async (req, res) => {
  try {
    const db = await getDb();
    // Student dashboard uses JWT user id; allow "Student" role to resolve by user_id.
    // For Admin/Staff/Teacher flows, keep the existing student-id behavior.
    const isStudent = req.user && req.user.role === "Student";
    const student = isStudent
      ? await db.collection("Students").findOne({ user_id: req.user.id })
      : await db.collection("Students").findOne({ _id: Number(req.params.id) });
    if (!student) return res.status(404).json({ message: "Student not found" });
    const hash = generateProfileHash(student);
    res.json({ hash });
  } catch (e) {
    res.status(500).json({ message: "Failed to generate profile hash", error: e.message });
  }
});

studentRouter.post(
  "/",
  body("first_name").notEmpty(),
  body("last_name").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { first_name, last_name, date_of_birth, enrollment_date, status, reason } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Students").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Students").insertOne({
        _id: nextId,
        id: nextId,
        user_id: null,
        first_name,
        last_name,
        date_of_birth: date_of_birth ? new Date(date_of_birth) : null,
        enrollment_date: enrollment_date ? new Date(enrollment_date) : null,
        status: status || "Active",
        created_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create student", error: e.message });
    }
  }
);

studentRouter.put(
  "/:id",
  body("first_name").optional().notEmpty(),
  body("last_name").optional().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { first_name, last_name, date_of_birth, enrollment_date, status, reason } = req.body;
    try {
      const db = await getDb();
      const sid = Number(req.params.id);
      const before = await db.collection("Students").findOne({ _id: sid });

      const $set = {};
      if (first_name !== undefined) $set.first_name = first_name;
      if (last_name !== undefined) $set.last_name = last_name;
      if (date_of_birth !== undefined) $set.date_of_birth = date_of_birth ? new Date(date_of_birth) : null;
      if (enrollment_date !== undefined) $set.enrollment_date = enrollment_date ? new Date(enrollment_date) : null;
      if (status !== undefined) $set.status = status;

      if (Object.keys($set).length) {
        await db.collection("Students").updateOne({ _id: sid }, { $set });
      }

      const after = await db.collection("Students").findOne({ _id: sid });
      if (after) {
        recordLedgerEvent("StudentProfileUpdate", sid, {
          action: "update",
          before: before || null,
          after,
          reason: reason || "Standard administrative update"
        });
      }
      res.json({ message: "Student updated" });
    } catch (e) {
      res.status(500).json({ message: "Failed to update student", error: e.message });
    }
  }
);

studentRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("Students").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Student deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete student", error: e.message });
  }
});

