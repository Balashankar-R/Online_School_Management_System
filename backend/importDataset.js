import fs from 'fs';
import mysql from 'mysql2/promise';
import xlsx from 'xlsx';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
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

function formatDate(dateObj) {
    if (!dateObj) return null;
    if (typeof dateObj === 'string') return dateObj.split('T')[0];
    if (dateObj instanceof Date) {
        return dateObj.toISOString().split('T')[0];
    }
    return null;
}

function normalizeSheetNameMap(workbook) {
  const names = new Map();
  for (const n of workbook.SheetNames || []) {
    names.set(String(n).trim().toLowerCase(), n);
  }
  return names;
}

function getSheetRows(workbook, sheetNames, { required = false } = {}) {
  const map = normalizeSheetNameMap(workbook);
  let foundName = null;
  for (const cand of sheetNames) {
    const key = String(cand).trim().toLowerCase();
    if (map.has(key)) {
      foundName = map.get(key);
      break;
    }
  }
  if (!foundName) {
    if (required) throw new Error(`Missing required sheet: one of [${sheetNames.join(', ')}]`);
    return [];
  }
  const sheet = workbook.Sheets[foundName];
  if (!sheet) return [];
  return xlsx.utils.sheet_to_json(sheet, { defval: null });
}

async function truncateAll(conn) {
  // Full replacement import: clear all app tables that might reference core entities.
  // Order chosen to respect FK relations even if FK checks are enabled.
  const tables = [
    "LedgerVerification",
    "AcademicLedger",
    "AuditLogs",
    "TrajectoryMetrics",
    "PredictabilityIndex",
    "SubjectInfluenceGraph",
    "FinancialRecords",
    "Grades",
    "Attendance",
    "Enrollments",
    "ClassSubjects",
    "Assignments",
    "ParentStudent",
    "Parents",
    "Students",
    "Teachers",
    "Subjects",
    "Classes",
    "Users",
  ];

  await conn.query("SET FOREIGN_KEY_CHECKS=0;");
  for (const t of tables) {
    await conn.query(`TRUNCATE TABLE \`${t}\`;`);
  }
  await conn.query("SET FOREIGN_KEY_CHECKS=1;");
}

function buildLedgerHash(previousHash, event) {
  const combined = (previousHash || "genesis") + JSON.stringify(event);
  return crypto.createHash("sha256").update(combined).digest("hex");
}

function randomToken() {
  return crypto.randomBytes(32).toString("hex");
}

async function seedLedgerForStudents(conn, studentIds) {
  console.log("Seeding AcademicLedger + LedgerVerification...", studentIds.length, "students");
  let previousHash = null;

  for (const sid of studentIds) {
    const events = [
      {
        event_type: "StudentProfileUpdate",
        student_id: sid,
        event_data: {
          action: "seed",
          reason: "Initial profile synchronization during dataset import",
          changed_by: "Staff",
        },
      },
      {
        event_type: "Grade",
        student_id: sid,
        event_data: {
          action: "seed",
          reason: "Initial grade baseline generated from imported records",
          changed_by: "Staff",
        },
      },
      {
        event_type: "AttendanceSummary",
        student_id: sid,
        event_data: {
          action: "seed",
          reason: "Initial attendance baseline generated from imported records",
          changed_by: "Staff",
        },
      },
    ];

    for (const ev of events) {
      const currentHash = buildLedgerHash(previousHash, {
        event_type: ev.event_type,
        student_id: ev.student_id,
        event_data: ev.event_data,
      });

      const [result] = await conn.query(
        `INSERT INTO AcademicLedger (event_type, student_id, event_data, previous_hash, current_hash)
         VALUES (?, ?, ?, ?, ?)`,
        [
          ev.event_type,
          ev.student_id,
          JSON.stringify(ev.event_data),
          previousHash,
          currentHash,
        ]
      );

      await conn.query(
        `INSERT INTO LedgerVerification (ledger_id, verification_token, verified_by, verified_at)
         VALUES (?, ?, 'Ledger Verification Portal', NOW())`,
        [result.insertId, randomToken()]
      );

      previousHash = currentHash;
    }
  }
}

async function run() {
  const filePath = path.join(__dirname, '../dataset/school_management_dataset.xlsx');
  if (!fs.existsSync(filePath)) {
    console.error(`Dataset not found at ${filePath}`);
    process.exit(1);
  }

  console.log('Connecting to database...', DB_CONFIG.host, DB_CONFIG.port, DB_CONFIG.database);
  const conn = await mysql.createConnection(DB_CONFIG);
  
  console.log('Reading Excel file...');
  const workbook = xlsx.readFile(filePath, { cellDates: true });

  const sheets = {
    classes: getSheetRows(workbook, ["Classes", "Class"], { required: true }),
    subjects: getSheetRows(workbook, ["Subjects", "Subject"], { required: true }),
    students: getSheetRows(workbook, ["Students", "Student"], { required: true }),
    assignments: getSheetRows(workbook, ["Assignments", "Assignment"], { required: true }),
    grades: getSheetRows(workbook, ["Grades", "Grade"], { required: true }),
    attendance: getSheetRows(workbook, ["Attendance"], { required: true }),
    financials: getSheetRows(workbook, ["Financials", "Financial"], { required: false }),
  };

  console.log("Replacing database contents (TRUNCATE + reload)...");
  await truncateAll(conn);

  // Ensure baseline system users exist after truncate (so you can still login).
  const adminHash = await bcrypt.hash("admin123", 10);
  const staffHash = await bcrypt.hash("staff123", 10);
  await conn.query(
    `INSERT INTO Users (email, password_hash, role) VALUES
      ('admin@school.com', ?, 'Admin'),
      ('staff@school.com', ?, 'Staff')
    `,
    [adminHash, staffHash]
  );

  // 1. Subjects
  console.log('Inserting Subjects...', sheets.subjects.length);
  for (const row of sheets.subjects) {
    if(!row.subject_id) continue;
    await conn.query(
      `INSERT INTO Subjects (id, name, code, description) VALUES (?, ?, ?, ?)`,
      [row.subject_id, row.name || 'Unknown', row.code || ('SUBJ' + row.subject_id), row.description || '']
    );
  }

  // 2. Classes
  console.log('Inserting Classes...', sheets.classes.length);
  for (const row of sheets.classes) {
    if(!row.class_id) continue;
    await conn.query(
      `INSERT INTO Classes (id, name, grade_level) VALUES (?, ?, ?)`,
      [row.class_id, row.name || 'Unknown Class', row.grade_level || 'General']
    );
  }

  // 3. Students & Users
  console.log('Inserting Students & Users...', sheets.students.length);
  const passwordHash = await bcrypt.hash('student123', 10);
  for (const row of sheets.students) {
    if(!row.student_id) continue;
    
    let userId = null;
    if (row.first_name && row.last_name) {
        const email = `student${row.student_id}@school.com`;
        const [res] = await conn.query(
          `INSERT INTO Users (email, password_hash, role) VALUES (?, ?, 'Student')`,
          [email, passwordHash]
        );
        userId = res.insertId;
    }
    
    const dob = formatDate(row.date_of_birth) || '2000-01-01';
    const enrollStr = formatDate(row.enrollment_date) || '2020-01-01';

    await conn.query(
      `INSERT INTO Students (id, user_id, first_name, last_name, date_of_birth, enrollment_date, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [row.student_id, userId, row.first_name || 'Unknown', row.last_name || 'Name', dob, enrollStr, row.status || 'Active']
    );
  }

  // 4. Assignments
  console.log('Inserting Assignments...', sheets.assignments.length);
  for (const row of sheets.assignments) {
    if(!row.assignment_id) continue;
    
    const dueDate = formatDate(row.due_date) || '2024-12-31';

    await conn.query(
      `INSERT INTO Assignments (id, class_id, subject_id, title, due_date, max_marks) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [row.assignment_id, row.class_id || 1, row.subject_id || 1, row.title || 'Untitled', dueDate, row.max_marks || 100]
    );
  }

  // 5. Grades
  console.log('Inserting Grades...', sheets.grades.length);
  for (const row of sheets.grades) {
    if(!row.grade_id) continue;
    await conn.query(
      `INSERT INTO Grades (id, student_id, assignment_id, marks_obtained) 
       VALUES (?, ?, ?, ?)`,
      [row.grade_id, row.student_id, row.assignment_id, row.marks_obtained || 0]
    );
  }

  // 6. Attendance
  console.log('Inserting Attendance...', sheets.attendance.length);
  for (const row of sheets.attendance) {
    if(!row.attendance_id) continue;
    const attDate = formatDate(row.date) || '2024-01-01';

    await conn.query(
      `INSERT INTO Attendance (id, student_id, class_id, date, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [row.attendance_id, row.student_id, row.class_id || 1, attDate, row.status || 'Present']
    );
  }

  // 7. Financials
  console.log('Inserting FinancialRecords...', sheets.financials.length);
  for (const row of sheets.financials) {
    if(!row.record_id) continue;
    await conn.query(
      `INSERT INTO FinancialRecords (id, student_id, amount, type, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [row.record_id, row.student_id, row.amount || 0, row.type || 'Fee', row.status || 'Completed']
    );
  }

  const studentIds = sheets.students
    .map((s) => Number(s.student_id))
    .filter((id) => Number.isFinite(id) && id > 0);
  await seedLedgerForStudents(conn, studentIds);

  console.log('Data import completed successfully!');
  await conn.end();
}

run().catch(err => {
  console.error('Fatal error during import:', err);
  process.exit(1);
});
