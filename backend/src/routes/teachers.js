import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";

export const teacherRouter = express.Router();

teacherRouter.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.collection("Teachers").find({}).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list teachers", error: e.message });
  }
});

teacherRouter.post(
  "/",
  body("first_name").notEmpty(),
  body("last_name").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { first_name, last_name, hire_date, department } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Teachers").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Teachers").insertOne({
        _id: nextId,
        id: nextId,
        user_id: null,
        first_name,
        last_name,
        hire_date: hire_date ? new Date(hire_date) : null,
        department: department || null,
        created_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create teacher", error: e.message });
    }
  }
);

teacherRouter.put("/:id", async (req, res) => {
  const { first_name, last_name, hire_date, department } = req.body;
  try {
    const db = await getDb();
    const tid = Number(req.params.id);
    const $set = {};
    if (first_name !== undefined) $set.first_name = first_name;
    if (last_name !== undefined) $set.last_name = last_name;
    if (hire_date !== undefined) $set.hire_date = hire_date ? new Date(hire_date) : null;
    if (department !== undefined) $set.department = department;
    if (Object.keys($set).length) {
      await db.collection("Teachers").updateOne({ _id: tid }, { $set });
    }
    res.json({ message: "Teacher updated" });
  } catch (e) {
    res.status(500).json({ message: "Failed to update teacher", error: e.message });
  }
});

teacherRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("Teachers").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Teacher deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete teacher", error: e.message });
  }
});

