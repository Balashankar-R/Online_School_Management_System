import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";
import { recordLedgerEvent } from "../services/ledgerService.js";

export const gradesRouter = express.Router();

gradesRouter.get("/series", async (req, res) => {
  try {
    let { student_id } = req.query;

    if (req.user && req.user.role === "Student") {
      const db = await getDb();
      const s = await db.collection("Students").findOne({ user_id: req.user.id }, { projection: { _id: 1, first_name: 1, last_name: 1 } });
      if (!s) return res.json({ student: null, points: [] });
      student_id = s._id;
    }

    if (!student_id) {
      return res.status(400).json({ message: "student_id is required (or login as Student)" });
    }

    // For now, support a single student_id (UI filter is single UID).
    const sid = Number(student_id);
    if (!Number.isFinite(sid) || sid <= 0) {
      return res.status(400).json({ message: "Invalid student_id" });
    }

    const db = await getDb();
    const studentDoc = await db.collection("Students").findOne({ _id: sid }, { projection: { _id: 1, first_name: 1, last_name: 1 } });

    const rows = await db.collection("Grades").aggregate([
      { $match: { student_id: sid } },
      {
        $lookup: {
          from: "Assignments",
          localField: "assignment_id",
          foreignField: "_id",
          as: "assignment",
        },
      },
      { $unwind: { path: "$assignment", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          assignment_id: 1,
          marks_obtained: 1,
          assignment_title: "$assignment.title",
          due_date: "$assignment.due_date",
          max_marks: "$assignment.max_marks",
        },
      },
      { $sort: { due_date: 1, assignment_id: 1 } },
    ]).toArray();

    const student = studentDoc
      ? { id: sid, name: `${studentDoc.first_name} ${studentDoc.last_name}` }
      : { id: sid, name: `Student ${sid}` };

    const points = rows.map((r) => ({
      assignment_id: r.assignment_id,
      assignment: `A${r.assignment_id}`,
      title: r.assignment_title || `Assignment ${r.assignment_id}`,
      due_date: r.due_date ?? null,
      max_marks: Number(r.max_marks ?? 100),
      score: Number(r.marks_obtained ?? 0),
    }));

    return res.json({ student, points });
  } catch (e) {
    return res.status(500).json({ message: "Failed to build grade series", error: e.message });
  }
});

gradesRouter.get("/", async (req, res) => {
  let { student_id, assignment_id } = req.query;
  if (req.user && req.user.role === "Student") {
    const db = await getDb();
    const s = await db.collection("Students").findOne({ user_id: req.user.id }, { projection: { _id: 1 } });
    if (!s) return res.json([]);
    student_id = s._id;
  }
  try {
    const db = await getDb();
    const filter = {};
    if (student_id) filter.student_id = Number(student_id);
    if (assignment_id) filter.assignment_id = Number(assignment_id);
    const rows = await db.collection("Grades").find(filter).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list grades", error: e.message });
  }
});

gradesRouter.get("/stats", async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.collection("Grades").aggregate([
      {
        $group: {
          _id: "$assignment_id",
          average: { $avg: { $toDouble: "$marks_obtained" } },
          high: { $max: { $toDouble: "$marks_obtained" } },
          low: { $min: { $toDouble: "$marks_obtained" } },
        },
      },
      {
        $project: {
          _id: 0,
          assignment_id: "$_id",
          average: { $round: ["$average", 2] },
          high: 1,
          low: 1,
        },
      },
      { $sort: { assignment_id: 1 } },
    ]).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to get grades stats", error: e.message });
  }
});

gradesRouter.post(
  "/",
  body("student_id").isInt(),
  body("assignment_id").isInt(),
  body("marks_obtained").isFloat({ min: 0 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { student_id, assignment_id, marks_obtained, reason } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Grades").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Grades").insertOne({
        _id: nextId,
        id: nextId,
        student_id: Number(student_id),
        assignment_id: Number(assignment_id),
        marks_obtained: Number(marks_obtained),
        graded_at: new Date(),
      });

      // SATL: record grade event
      recordLedgerEvent("Grade", student_id, {
        action: "create",
        grade_id: nextId,
        assignment_id,
        marks_obtained,
        reason: reason || "Standard administrative update",
        changed_by: req.user ? req.user.role : "Unknown"
      });

      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create grade", error: e.message });
    }
  }
);

gradesRouter.put(
  "/:id",
  body("marks_obtained").optional().isFloat({ min: 0 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { marks_obtained, reason } = req.body;
    try {
      const gradeId = req.params.id;
      const db = await getDb();
      const gid = Number(gradeId);
      const before = await db.collection("Grades").findOne({ _id: gid });

      const $set = {};
      if (marks_obtained !== undefined) $set.marks_obtained = Number(marks_obtained);
      if (Object.keys($set).length) {
        await db.collection("Grades").updateOne({ _id: gid }, { $set });
      }

      const after = await db.collection("Grades").findOne({ _id: gid });

      // SATL: record grade edit event
      if (after) {
        recordLedgerEvent("Grade", after.student_id, {
          action: "update",
          grade_id: gradeId,
          before: before || null,
          after,
          reason: reason || "Standard administrative update",
          changed_by: req.user ? req.user.role : "Unknown"
        });
      }

      res.json({ message: "Grade updated" });
    } catch (e) {
      res.status(500).json({ message: "Failed to update grade", error: e.message });
    }
  }
);

gradesRouter.delete("/:id", async (req, res) => {
  try {
    const gradeId = req.params.id;
    const db = await getDb();
    const gid = Number(gradeId);
    const row = await db.collection("Grades").findOne({ _id: gid });
    await db.collection("Grades").deleteOne({ _id: gid });

    // SATL: record grade deletion event
    if (row) {
      recordLedgerEvent("Grade", row.student_id, {
        action: "delete",
        grade_id: gradeId,
        before: row,
      });
    }

    res.json({ message: "Grade deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete grade", error: e.message });
  }
});

