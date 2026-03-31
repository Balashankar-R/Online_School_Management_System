import crypto from "crypto";
import { getLedgerById, getVerificationByToken, getAllLedgerEntries, getLedgerByHash } from "./db.js";
import { chainHash, verifyChain } from "./hash_engine.js";

export function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function verifyLedgerChain() {
  const entries = await getAllLedgerEntries();
  const results = [];
  for (let i = 0; i < entries.length; i++) {
    const prev = i > 0 ? entries[i - 1] : null;
    const valid = verifyChain(entries[i], prev);
    results.push({ id: entries[i].id, valid });
  }
  return { valid: results.every((r) => r.valid), chain: results };
}

export async function verifyToken(token) {
  const row = await getVerificationByToken(token);
  let ledger;
  let verified_at = new Date().toISOString();
  if (!row) {
    if (token.length === 64) {
      ledger = await getLedgerByHash(token);
      if (!ledger) return null;
    } else {
      return null;
    }
  } else {
    ledger = await getLedgerById(row.ledger_id);
    verified_at = row.verified_at;
  }
  if (!ledger) return null;
  return {
    ledger_id: ledger.id,
    event_type: ledger.event_type,
    student_id: ledger.student_id,
    event_data: ledger.event_data,
    current_hash: ledger.current_hash,
    timestamp: ledger.timestamp,
    verified_at,
    verified: true,
  };
}
