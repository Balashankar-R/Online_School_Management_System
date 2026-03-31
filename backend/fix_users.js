import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

async function run() {
  const c = await mysql.createConnection({
    host: '127.0.0.1', port: 3307, user: 'sis_user', password: 'sis_password', database: 'school_sis'
  });
  const [rows] = await c.query("SELECT id, email, role FROM Users WHERE id IN (1, 2, 62)");
  console.log(rows);
  
  // Actually, I shouldn't have changed admin1 to Staff. Let me set it back.
  await c.query("UPDATE Users SET role = 'Admin' WHERE email = 'admin@school.com'");
  
  // And let's find student 1's email.
  const [students] = await c.query("SELECT email, role FROM Users WHERE role = 'Student' LIMIT 1");
  console.log("Found student:", students[0]);
  
  c.end();
}
run();
