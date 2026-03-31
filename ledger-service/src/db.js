const EVENT_TYPES = ["Grade", "AttendanceSummary", "Certification", "Promotion", "Transfer", "StudentProfileUpdate"];
import { getDb } from "./mongo.js";

export async function getLastLedgerHash() {
  const db = await getDb();
  const last = await db.collection("AcademicLedger").find({}, { projection: { current_hash: 1 } }).sort({ _id: -1 }).limit(1).toArray();
  return last[0]?.current_hash ?? null;
}

export async function insertLedgerEntry(entry) {
  const { event_type, student_id, event_data, previous_hash, current_hash } = entry;
  if (!EVENT_TYPES.includes(event_type)) {
    throw new Error("Invalid event_type");
  }
  const db = await getDb();
  const last = await db.collection("AcademicLedger").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
  const nextId = (last[0]?._id ?? 0) + 1;
  await db.collection("AcademicLedger").insertOne({
    _id: nextId,
    id: nextId,
    event_type,
    student_id: student_id ?? null,
    event_data,
    previous_hash: previous_hash ?? null,
    current_hash,
    timestamp: new Date(),
  });
  return nextId;
}

export async function getLedgerById(id) {
  const db = await getDb();
  return (await db.collection("AcademicLedger").findOne({ _id: Number(id) })) ?? null;
}

export async function getLedgerByHash(hash) {
  const db = await getDb();
  return (await db.collection("AcademicLedger").findOne({ current_hash: hash })) ?? null;
}

export async function getLedgerByStudent(student_id) {
  const db = await getDb();
  const sid = Number(student_id);
  const rows = await db.collection("AcademicLedger").aggregate([
    { $match: { student_id: sid } },
    { $sort: { timestamp: 1, _id: 1 } },
    {
      $lookup: {
        from: "LedgerVerification",
        localField: "_id",
        foreignField: "ledger_id",
        as: "verification",
      },
    },
    { $unwind: { path: "$verification", preserveNullAndEmptyArrays: true } },
    {
      $addFields: {
        verification_token: "$verification.verification_token",
      },
    },
    { $project: { verification: 0 } },
  ]).toArray();
  return rows;
}

export async function createVerification(ledger_id, token) {
  const db = await getDb();
  const last = await db.collection("LedgerVerification").find({}, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).toArray();
  const nextId = (last[0]?._id ?? 0) + 1;
  await db.collection("LedgerVerification").insertOne({
    _id: nextId,
    id: nextId,
    ledger_id: Number(ledger_id),
    verification_token: token,
    verified_by: null,
    verified_at: null,
  });
  return nextId;
}

export async function getVerificationByToken(token) {
  const db = await getDb();
  return (await db.collection("LedgerVerification").findOne({ verification_token: token })) ?? null;
}

export async function getAllLedgerEntries() {
  const db = await getDb();
  const rows = await db.collection("AcademicLedger").aggregate([
    { $sort: { _id: 1 } },
    {
      $lookup: {
        from: "LedgerVerification",
        localField: "_id",
        foreignField: "ledger_id",
        as: "verification",
      },
    },
    { $unwind: { path: "$verification", preserveNullAndEmptyArrays: true } },
    { $addFields: { verification_token: "$verification.verification_token" } },
    { $project: { verification: 0 } },
  ]).toArray();
  return rows;
}
