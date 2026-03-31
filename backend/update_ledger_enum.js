import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function run() {
  const c = await mysql.createConnection({
    host: '127.0.0.1', port: 3307, user: 'sis_user', password: 'sis_password', database: 'school_sis'
  });
  try {
    const q1 = "ALTER TABLE Users MODIFY COLUMN role ENUM('Admin','Teacher','Student','Parent','Financial Officer','IT Administrator', 'Staff') NOT NULL";
    await c.execute(q1);
    console.log("Altered Users ENUM");

    const q2 = "ALTER TABLE AcademicLedger MODIFY COLUMN event_type ENUM('Grade','AttendanceSummary','Certification','Promotion','Transfer', 'StudentProfileUpdate') NOT NULL";
    await c.execute(q2);
    console.log("Altered AcademicLedger ENUM");
  } catch(e) {
    console.error(e);
  } finally {
    c.end();
  }
}
run();
