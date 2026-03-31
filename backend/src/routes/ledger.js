import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const ledgerRouter = express.Router();
import { verifyJwt } from "../middleware/auth.js";
import { auditLogger } from "../middleware/audit.js";
import { getDb } from "../utils/mongo.js";

const baseUrl = process.env.LEDGER_SERVICE_URL || "http://localhost:6000";

ledgerRouter.post("/record-event", verifyJwt, auditLogger("ledger"), async (req, res) => {
  try {
    const { data } = await axios.post(`${baseUrl}/ledger/record-event`, req.body);
    res.status(201).json(data);
  } catch (e) {
    res.status(500).json({ message: "Failed to record ledger event", error: e.message });
  }
});

ledgerRouter.get("/verify/:token", async (req, res) => {
  try {
    const { data } = await axios.get(`${baseUrl}/ledger/verify/${req.params.token}`);
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: "Failed to verify ledger token", error: e.message });
  }
});

ledgerRouter.get("/student-history/:student_id", verifyJwt, async (req, res) => {
  try {
    let targetId = req.params.student_id;
    
    // Important: students pass their user_id, need to map to actual student_id
    if (req.user && req.user.role === "Student") {
      const db = await getDb();
      const s = await db.collection("Students").findOne({ user_id: req.user.id }, { projection: { _id: 1 } });
      if (!s) return res.json({ student_id: req.user.id, entries: [] });
      targetId = s._id;
    }

    const { data } = await axios.get(
      `${baseUrl}/ledger/student-history/${targetId}`
    );
    res.json(data);
  } catch (e) {
    res
      .status(500)
      .json({ message: "Failed to fetch student ledger history", error: e.message });
  }
});

ledgerRouter.get("/explorer", verifyJwt, async (req, res) => {
  try {
    if (req.user.role !== "Admin" && req.user.role !== "Staff") {
      return res.status(403).json({ message: "Admin or Staff only" });
    }
    const { data } = await axios.get(`${baseUrl}/ledger/explorer`);
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch top ledger explorer", error: e.message });
  }
});

