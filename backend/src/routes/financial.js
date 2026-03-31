import express from "express";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";

export const financeRouter = express.Router();

financeRouter.get("/", async (req, res) => {
  const { student_id } = req.query;
  try {
    const db = await getDb();
    const filter = {};
    if (student_id) filter.student_id = Number(student_id);
    const rows = await db.collection("FinancialRecords").find(filter).toArray();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: "Failed to list financial records", error: e.message });
  }
});

financeRouter.post(
  "/",
  body("amount").isFloat(),
  body("type").isIn(["Tuition", "Fee", "Payment", "Refund"]),
  body("status").optional().isIn(["Pending", "Completed", "Failed"]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { student_id, amount, type, status, description } = req.body;
    try {
      const db = await getDb();
      const last = await db.collection("FinancialRecords").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
      const nextId = (last[0]?._id ?? 0) + 1;
      await db.collection("FinancialRecords").insertOne({
        _id: nextId,
        id: nextId,
        student_id: student_id ? Number(student_id) : null,
        amount: Number(amount),
        type,
        status: status || "Pending",
        description: description || null,
        recorded_at: new Date(),
      });
      res.status(201).json({ id: nextId });
    } catch (e) {
      res.status(500).json({ message: "Failed to create financial record", error: e.message });
    }
  }
);

financeRouter.put("/:id", async (req, res) => {
  const { amount, type, status, description } = req.body;
  try {
    const db = await getDb();
    const fid = Number(req.params.id);
    const $set = {};
    if (amount !== undefined) $set.amount = Number(amount);
    if (type !== undefined) $set.type = type;
    if (status !== undefined) $set.status = status;
    if (description !== undefined) $set.description = description;
    if (Object.keys($set).length) {
      await db.collection("FinancialRecords").updateOne({ _id: fid }, { $set });
    }
    res.json({ message: "Financial record updated" });
  } catch (e) {
    res.status(500).json({ message: "Failed to update financial record", error: e.message });
  }
});

financeRouter.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.collection("FinancialRecords").deleteOne({ _id: Number(req.params.id) });
    res.json({ message: "Financial record deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete financial record", error: e.message });
  }
});

