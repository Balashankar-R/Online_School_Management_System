const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
    try {
        const hash = await bcrypt.hash('staff123', 10);
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            port: parseInt(process.env.DB_PORT) || 3307,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME || 'school_sis'
        });
        
        // Ensure Staff enum exists before inserting
        try {
           await conn.query("ALTER TABLE Users MODIFY COLUMN role ENUM('Admin','Teacher','Student','Parent','Financial Officer','IT Administrator', 'Staff') NOT NULL");
           console.log("Successfully altered Users table to include Staff enum.");
        } catch(alterErr) {
           console.log("Alter table might have failed or enum already exists: ", alterErr.message);
        }

        // Insert staff user
        await conn.query(`INSERT INTO Users (email, password_hash, role) VALUES ('staff@school.com', ?, 'Staff') ON DUPLICATE KEY UPDATE role='Staff'`, [hash]);
        console.log("Staff user 'staff@school.com' created successfully!");
        
        await conn.end();
    } catch (e) {
        console.error("Error creating staff:", e);
    }
}
run();
