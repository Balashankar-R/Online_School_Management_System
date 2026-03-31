const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function run() {
    try {
        const hash = await bcrypt.hash('admin123', 10);
        const conn = await mysql.createConnection({
            host: '127.0.0.1', 
            port: 3307, 
            user: 'root', 
            database: 'school_sis'
        });
        
        // Insert admin user
        await conn.query(`INSERT INTO Users (email, password_hash, role) VALUES ('admin@school.com', ?, 'Admin')`, [hash]);
        console.log("Admin user created successfully!");
        
        await conn.end();
    } catch (e) {
        console.error(e);
    }
}
run();
