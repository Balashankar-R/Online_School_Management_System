import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";

export const subjectRouter = express.Router();

subjectRouter.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.collection("Subjects").find({}).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list subjects", error: e.message });
  }
});

subjectRouter.post(
  "/",
  body("name").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, code, description } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("Subjects").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("Subjects").insertOne({
        _id: nextId,
        id: nextId,
        name,
        code: code || null,
        description: description || null,
        created_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create subject", error: e.message });
    }
  }
);

subjectRouter.put("/:id", async (req, res) => {
  const { name, code, description } = req.body;
  try {
    const db = await getDb();
    const sid = Number(req.params.id);
    const $set = {};
    if (name !== undefined) $set.name = name;
    if (code !== undefined) $set.code = code;
    if (description !== undefined) $set.description = description;
    if (Object.keys($set).length) {
      await db.collection("Subjects").updateOne({ _id: sid }, { $set });
    }
    res.json({ message: "Subject updated" });
  } catch (e) {
    res.status(500).json({ message: "Failed to update subject", error: e.message });
  }
});

subjectRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("Subjects").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Subject deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete subject", error: e.message });
  }
});

