import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

async function run() {
  const c = await mysql.createConnection({
    host: '127.0.0.1', port: 3307, user: 'sis_user', password: 'sis_password', database: 'school_sis'
  });
  
  const [admin] = await c.query("SELECT email FROM Users WHERE role = 'Admin' LIMIT 1");
  const [staff] = await c.query("SELECT email FROM Users WHERE role = 'Staff' LIMIT 1");
  const [student] = await c.query("SELECT email FROM Users WHERE role = 'Student' LIMIT 1");
  
  console.log("Admin:", admin[0]?.email);
  console.log("Staff:", staff[0]?.email);
  console.log("Student:", student[0]?.email);
  
  // Set student 1 password to student123 for testing!
  const bcrypt = await import("bcrypt");
  const hash = await bcrypt.hash("student123", 10);
  if (student[0]) {
    await c.query("UPDATE Users SET password_hash = ? WHERE email = ?", [hash, student[0].email]);
    console.log("Updated student password to student123");
  } else {
    // create student
    await c.query("INSERT INTO Users (email, password_hash, role) VALUES ('student@school.com', ?, 'Student')", [hash])
    console.log("Created student@school.com with student123");
  }
  
  c.end();
}
run();
