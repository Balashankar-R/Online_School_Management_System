import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT) || 3307,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'school_sis',
  multipleStatements: true
};

async function clean() {
  console.log('Connecting to database...');
  const conn = await mysql.createConnection(DB_CONFIG);
  
  await conn.query('SET FOREIGN_KEY_CHECKS=0;');

  console.log('Truncating tables...');
  await conn.query(`
    TRUNCATE TABLE FinancialRecords;
    TRUNCATE TABLE Grades;
    TRUNCATE TABLE Assignments;
    TRUNCATE TABLE Attendance;
    TRUNCATE TABLE Enrollments;
    TRUNCATE TABLE ClassSubjects;
    TRUNCATE TABLE Classes;
    TRUNCATE TABLE Subjects;
    TRUNCATE TABLE TrajectoryMetrics;
    TRUNCATE TABLE PredictabilityIndex;
    TRUNCATE TABLE SubjectInfluenceGraph;
    TRUNCATE TABLE LedgerVerification;
    TRUNCATE TABLE AcademicLedger;
    TRUNCATE TABLE AuditLogs;
  `);

  console.log('Deleting Students and their User accounts...');
  // Delete students and their users
  await conn.query(`DELETE FROM Students;`);
  await conn.query(`DELETE FROM Users WHERE role='Student';`);

  await conn.query('SET FOREIGN_KEY_CHECKS=1;');
  console.log('Clean up completed!');
  await conn.end();
}

clean().catch(console.error);
