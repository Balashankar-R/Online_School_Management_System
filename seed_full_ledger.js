const mysql = require("mysql2/promise");
const crypto = require("crypto");

const dbConfig = {
  host: "127.0.0.1",
  user: "sis_user",
  password: "sis_password",
  database: "school_sis",
  port: 3307,
};

async function seedLedger() {
  const db = await mysql.createConnection(dbConfig);
  console.log("Connected to DB...");
  const [grades] = await db.execute("SELECT * FROM Grades");
  const [attendance] = await db.execute("SELECT * FROM Attendance");

  // Get previous hash
  const [[lastEvent]] = await db.execute("SELECT current_hash FROM AcademicLedger ORDER BY id DESC LIMIT 1");
  let prev_hash = lastEvent ? lastEvent.current_hash : crypto.createHash('sha256').update('GENESIS').digest('hex');

  let insertedCount = 0;

  for (const grade of grades) {
      const details = {
          action: "create",
          grade_id: grade.id,
          assignment_id: grade.assignment_id,
          marks_obtained: grade.marks_obtained,
      };
      const detailsStr = JSON.stringify(details);
      const hashInput = prev_hash + "Grade" + grade.student_id + detailsStr;
      const hash = crypto.createHash("sha256").update(hashInput).digest("hex");

      await db.execute(
          "INSERT INTO AcademicLedger (event_type, student_id, event_data, previous_hash, current_hash) VALUES (?, ?, ?, ?, ?)",
          ["Grade", grade.student_id, detailsStr, prev_hash, hash]
      );
      prev_hash = hash;
      insertedCount++;
  }

  for (const att of attendance) {
      const details = {
          attendance_id: att.id,
          action: "create",
          class_id: att.class_id,
          date: att.date,
          status: att.status,
      };
      const detailsStr = JSON.stringify(details);
      const hashInput = prev_hash + "AttendanceSummary" + att.student_id + detailsStr;
      const hash = crypto.createHash("sha256").update(hashInput).digest("hex");

      await db.execute(
          "INSERT INTO AcademicLedger (event_type, student_id, event_data, previous_hash, current_hash) VALUES (?, ?, ?, ?, ?)",
          ["AttendanceSummary", att.student_id, detailsStr, prev_hash, hash]
      );
      prev_hash = hash;
      insertedCount++;
  }

  console.log(`Successfully seeded ${insertedCount} historical records into the ledger!`);
  await db.end();
}

seedLedger().catch(console.error);
