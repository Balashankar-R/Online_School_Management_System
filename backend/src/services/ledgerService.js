import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const ledgerBaseUrl = process.env.LEDGER_SERVICE_URL || "http://localhost:6000";

export async function recordLedgerEvent(eventType, studentId, eventData) {
  try {
    await axios.post(`${ledgerBaseUrl}/ledger/record-event`, {
      event_type: eventType,
      student_id: studentId ?? null,
      event_data: eventData,
    });
  } catch (e) {
    // Do not block core flows on ledger failure, but log for operators
    // eslint-disable-next-line no-console
    console.error("SATL ledger record failed", e.message);
  }
}

