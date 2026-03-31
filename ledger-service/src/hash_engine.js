import crypto from "crypto";

const ALGO = "sha256";

export function hashPayload(payload) {
  const str = typeof payload === "string" ? payload : JSON.stringify(payload);
  return crypto.createHash(ALGO).update(str).digest("hex");
}

export function chainHash(previousHash, eventData) {
  const combined = (previousHash || "genesis") + JSON.stringify(eventData);
  return crypto.createHash(ALGO).update(combined).digest("hex");
}

export function verifyChain(record, previousRecord) {
  if (!previousRecord) return record.previous_hash === null || record.previous_hash === "";
  let parsedEventData = record.event_data;
  if (typeof parsedEventData === "string") {
    try {
      parsedEventData = JSON.parse(parsedEventData);
    } catch (_e) {
      // Keep raw payload if parse fails.
    }
  }
  const expected = chainHash(previousRecord.current_hash, {
    event_type: record.event_type,
    student_id: record.student_id,
    event_data: parsedEventData,
  });
  return record.current_hash === expected;
}
