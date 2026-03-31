import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

async function insertStaff() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const passwordHash = await bcrypt.hash("staff123", 10);
    
    // Check if staff@school.com exists
    const [rows] = await connection.execute("SELECT id FROM Users WHERE email = ?", ['staff@school.com']);
    if (rows.length > 0) {
      console.log("Staff user already exists.");
    } else {
      await connection.execute(
        "INSERT INTO Users (email, password_hash, role) VALUES (?, ?, ?)",
        ['staff@school.com', passwordHash, 'Staff']
      );
      console.log("Successfully inserted staff@school.com user.");
    }
  } catch(e) {
    console.error("Error inserting staff user:", e);
  } finally {
    await connection.end();
  }
}

insertStaff();
