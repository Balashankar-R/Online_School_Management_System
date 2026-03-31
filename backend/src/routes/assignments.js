import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";

export const assignmentsRouter = express.Router();

assignmentsRouter.get("/", async (req, res) => {
  const { class_id, subject_id } = req.query;
  try {
    const db = await getDb();
    const filter = {};
    if (class_id) filter.class_id = Number(class_id);
    if (subject_id) filter.subject_id = Number(subject_id);
    const rows = await db.collection("Assignments").find(filter).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list assignments", error: e.message });
  }
});

assignmentsRouter.post(
  "/",
  body("class_id").isInt(),
  body("subject_id").isInt(),
  body("title").notEmpty(),
  body("max_marks").isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { class_id, subject_id, title, description, due_date, max_marks } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Assignments").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Assignments").insertOne({
        _id: nextId,
        id: nextId,
        class_id: Number(class_id),
        subject_id: Number(subject_id),
        title,
        description: description || null,
        due_date: due_date ? new Date(due_date) : null,
        max_marks: Number(max_marks),
        created_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create assignment", error: e.message });
    }
  }
);

assignmentsRouter.put("/:id", async (req, res) => {
  const { title, description, due_date, max_marks } = req.body;
  try {
    const db = await getDb();
    const aid = Number(req.params.id);
    const $set = {};
    if (title !== undefined) $set.title = title;
    if (description !== undefined) $set.description = description;
    if (due_date !== undefined) $set.due_date = due_date ? new Date(due_date) : null;
    if (max_marks !== undefined) $set.max_marks = Number(max_marks);
    if (Object.keys($set).length) {
      await db.collection("Assignments").updateOne({ _id: aid }, { $set });
    }
    res.json({ message: "Assignment updated" });
  } catch (e) {
    res.status(500).json({ message: "Failed to update assignment", error: e.message });
  }
});

assignmentsRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("Assignments").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Assignment deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete assignment", error: e.message });
  }
});

