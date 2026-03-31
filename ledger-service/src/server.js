import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  getLastLedgerHash,
  insertLedgerEntry,
  getLedgerByStudent,
  createVerification,
  getAllLedgerEntries,
} from "./db.js";
import { chainHash } from "./hash_engine.js";
import { generateToken, verifyLedgerChain, verifyToken } from "./verification.js";

dotenv.config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/ledger/record-event", async (req, res) => {
  try {
    const { event_type, student_id, event_data } = req.body;
    if (!event_type || !event_data) {
      return res.status(400).json({ message: "event_type and event_data required" });
    }
    const previous_hash = await getLastLedgerHash();
    const current_hash = chainHash(previous_hash, { event_type, student_id, event_data });
    const id = await insertLedgerEntry({
      event_type,
      student_id: student_id ?? null,
      event_data,
      previous_hash,
      current_hash,
    });
    const token = generateToken();
    await createVerification(id, token);
    res.status(201).json({ id, current_hash, previous_hash, verification_token: token });
  } catch (e) {
    res.status(500).json({ message: "Failed to record event", error: e.message });
  }
});

app.get("/ledger/verify/:token", async (req, res) => {
  try {
    const result = await verifyToken(req.params.token);
    if (!result) {
      return res.status(404).json({ message: "Verification token not found" });
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ message: "Verification failed", error: e.message });
  }
});

app.get("/ledger/student-history/:student_id", async (req, res) => {
  try {
    const entries = await getLedgerByStudent(req.params.student_id);
    res.json({ student_id: req.params.student_id, entries });
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch student history", error: e.message });
  }
});

app.get("/ledger/explorer", async (_req, res) => {
  try {
    const entries = await getAllLedgerEntries();
    const chainCheck = await verifyLedgerChain();
    res.json({ entries, chain_valid: chainCheck.valid });
  } catch (e) {
    res.status(500).json({ message: "Failed to list ledger", error: e.message });
  }
});

const port = process.env.PORT || 6000;
app.listen(port, () => console.log(`Ledger service listening on ${port}`));
