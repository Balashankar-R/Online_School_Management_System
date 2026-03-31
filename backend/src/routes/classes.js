import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";

export const classRouter = express.Router();

classRouter.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.collection("Classes").find({}).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list classes", error: e.message });
  }
});

classRouter.post(
  "/",
  body("name").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, grade_level, homeroom_teacher_id } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Classes").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Classes").insertOne({
        _id: nextId,
        id: nextId,
        name,
        grade_level: grade_level || null,
        homeroom_teacher_id: homeroom_teacher_id ? Number(homeroom_teacher_id) : null,
        created_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create class", error: e.message });
    }
  }
);

classRouter.put("/:id", async (req, res) => {
  const { name, grade_level, homeroom_teacher_id } = req.body;
  try {
    const db = await getDb();
    const cid = Number(req.params.id);
    const $set = {};
    if (name !== undefined) $set.name = name;
    if (grade_level !== undefined) $set.grade_level = grade_level;
    if (homeroom_teacher_id !== undefined) {
      $set.homeroom_teacher_id = homeroom_teacher_id ? Number(homeroom_teacher_id) : null;
    }
    if (Object.keys($set).length) {
      await db.collection("Classes").updateOne({ _id: cid }, { $set });
    }
    res.json({ message: "Class updated" });
  } catch (e) {
    res.status(500).json({ message: "Failed to update class", error: e.message });
  }
});

classRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("Classes").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Class deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete class", error: e.message });
  }
});

