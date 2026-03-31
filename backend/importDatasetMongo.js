import xlsx from "xlsx";
import bcrypt from "bcrypt";
import crypto from "crypto";
import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://balashankar_db_user:12345678pass@cluster0.k9r3u9v.mongodb.net/school_sis?retryWrites=true&w=majority&appName=Cluster0";

function formatDate(value, fallback = null) {
  if (!value) return fallback;
  if (value instanceof Date) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

function sheetRows(workbook, name) {
  const sheet = workbook.Sheets[name];
  if (!sheet) return [];
  return xlsx.utils.sheet_to_json(sheet, { defval: null });
}

function chainHash(previousHash, eventData) {
  const combined = (previousHash || "genesis") + JSON.stringify(eventData);
  return crypto.createHash("sha256").update(combined).digest("hex");
}

function randomToken() {
  return crypto.randomBytes(32).toString("hex");
}

async function resetCoreCollections(db) {
  const collections = [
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
  for (const c of collections) {
    await db.collection(c).deleteMany({});
  }
}

async function createIndexes(db) {
  await db.collection("Users").createIndex({ email: 1 }, { unique: true });
  await db.collection("Subjects").createIndex({ code: 1 }, { unique: true, sparse: true });
  await db.collection("LedgerVerification").createIndex({ verification_token: 1 }, { unique: true });
  await db.collection("ParentStudent").createIndex({ parent_id: 1, student_id: 1 }, { unique: true });
  await db.collection("Enrollments").createIndex({ student_id: 1, class_id: 1 });
  await db.collection("Grades").createIndex({ student_id: 1, assignment_id: 1 });
  await db.collection("Attendance").createIndex({ student_id: 1, class_id: 1, date: 1 });
}

async function run() {
  const datasetPath = path.join(__dirname, "../dataset/school_management_dataset.xlsx");
  const workbook = xlsx.readFile(datasetPath, { cellDates: true });
  const classes = sheetRows(workbook, "Classes");
  const subjects = sheetRows(workbook, "Subjects");
  const assignments = sheetRows(workbook, "Assignments");
  const students = sheetRows(workbook, "Students");
  const grades = sheetRows(workbook, "Grades");
  const attendance = sheetRows(workbook, "Attendance");
  const financials = sheetRows(workbook, "Financials");

  const client = new MongoClient(MONGO_URI, { maxPoolSize: 20 });
  await client.connect();
  const db = client.db();

  try {
    console.log("Resetting Atlas collections...");
    await resetCoreCollections(db);

    console.log("Creating Users...");
    const adminHash = await bcrypt.hash("admin123", 10);
    const staffHash = await bcrypt.hash("staff123", 10);
    const teacherHash = await bcrypt.hash("teacher123", 10);
    const parentHash = await bcrypt.hash("parent123", 10);
    const studentHash = await bcrypt.hash("student123", 10);

    let userId = 1;
    const users = [
      {
        _id: userId,
        id: userId++,
        email: "admin@school.com",
        password_hash: adminHash,
        role: "Admin",
        created_at: new Date(),
      },
      {
        _id: userId,
        id: userId++,
        email: "staff@school.com",
        password_hash: staffHash,
        role: "Staff",
        created_at: new Date(),
      },
    ];

    // Create teachers and their user accounts
    const teacherDocs = [];
    const teacherCount = Math.max(5, classes.length);
    for (let i = 1; i <= teacherCount; i += 1) {
      const tuid = userId++;
      users.push({
        _id: tuid,
        id: tuid,
        email: `teacher${i}@school.com`,
        password_hash: teacherHash,
        role: "Teacher",
        created_at: new Date(),
      });
      teacherDocs.push({
        _id: i,
        id: i,
        user_id: tuid,
        first_name: `Teacher${i}`,
        last_name: "Faculty",
        hire_date: new Date("2022-06-01"),
        department: "Academics",
        created_at: new Date(),
      });
    }

    await db.collection("Users").insertMany(users, { ordered: true });
    await db.collection("Teachers").insertMany(teacherDocs, { ordered: true });

    console.log("Creating Classes and Subjects...");
    const classDocs = classes
      .filter((c) => Number(c.class_id))
      .map((c, idx) => ({
        _id: Number(c.class_id),
        id: Number(c.class_id),
        name: c.name || `Class ${c.class_id}`,
        grade_level: c.grade_level || "General",
        homeroom_teacher_id: teacherDocs[idx % teacherDocs.length]._id,
        created_at: new Date(),
      }));
    const subjectDocs = subjects
      .filter((s) => Number(s.subject_id))
      .map((s) => ({
        _id: Number(s.subject_id),
        id: Number(s.subject_id),
        name: s.name || `Subject ${s.subject_id}`,
        code: s.code || `SUB-${s.subject_id}`,
        description: null,
        created_at: new Date(),
      }));
    await db.collection("Classes").insertMany(classDocs, { ordered: true });
    await db.collection("Subjects").insertMany(subjectDocs, { ordered: true });

    // Map class-subject-teacher relations
    const classSubjectDocs = [];
    let classSubjectId = 1;
    for (const c of classDocs) {
      for (const s of subjectDocs) {
        classSubjectDocs.push({
          _id: classSubjectId,
          id: classSubjectId,
          class_id: c._id,
          subject_id: s._id,
          teacher_id: teacherDocs[(classSubjectId - 1) % teacherDocs.length]._id,
        });
        classSubjectId += 1;
      }
    }
    await db.collection("ClassSubjects").insertMany(classSubjectDocs, { ordered: true });

    console.log("Creating Students, Parents, Enrollments...");
    const studentDocs = [];
    const enrollmentDocs = [];
    const parentDocs = [];
    const parentStudentDocs = [];

    let parentId = 1;
    for (let i = 0; i < students.length; i += 1) {
      const s = students[i];
      const sid = Number(s.student_id);
      if (!Number.isFinite(sid) || sid <= 0) continue;

      const suid = userId++;
      users.push({
        _id: suid,
        id: suid,
        email: `student${sid}@school.com`,
        password_hash: studentHash,
        role: "Student",
        created_at: new Date(),
      });

      const assignedClass = classDocs[i % classDocs.length]?._id ?? 1;
      studentDocs.push({
        _id: sid,
        id: sid,
        user_id: suid,
        first_name: s.first_name || "Unknown",
        last_name: s.last_name || "Student",
        date_of_birth: formatDate(s.date_of_birth, new Date("2007-01-01")),
        enrollment_date: formatDate(s.enrollment_date, new Date("2023-09-01")),
        status: s.status || "Active",
        created_at: new Date(),
      });

      enrollmentDocs.push({
        _id: sid,
        id: sid,
        student_id: sid,
        class_id: assignedClass,
        enrolled_at: formatDate(s.enrollment_date, new Date()),
      });

      // Create one parent per 3 students
      if (i % 3 === 0) {
        const puid = userId++;
        users.push({
          _id: puid,
          id: puid,
          email: `parent${parentId}@school.com`,
          password_hash: parentHash,
          role: "Parent",
          created_at: new Date(),
        });
        parentDocs.push({
          _id: parentId,
          id: parentId,
          user_id: puid,
          first_name: `Parent${parentId}`,
          last_name: "Guardian",
          phone: `900000${String(parentId).padStart(4, "0")}`,
          created_at: new Date(),
        });
        parentId += 1;
      }
      const linkedParentId = Math.ceil((i + 1) / 3);
      parentStudentDocs.push({
        _id: `${linkedParentId}:${sid}`,
        parent_id: linkedParentId,
        student_id: sid,
        relationship: "Guardian",
      });
    }

    // Insert appended users (students + parents)
    await db.collection("Users").insertMany(users.slice(2 + teacherCount), { ordered: true });
    await db.collection("Students").insertMany(studentDocs, { ordered: true });
    await db.collection("Parents").insertMany(parentDocs, { ordered: true });
    await db.collection("ParentStudent").insertMany(parentStudentDocs, { ordered: true });
    await db.collection("Enrollments").insertMany(enrollmentDocs, { ordered: true });

    console.log("Creating Assignments, Grades, Attendance, Financials...");
    const assignmentDocs = assignments
      .filter((a) => Number(a.assignment_id))
      .map((a) => ({
        _id: Number(a.assignment_id),
        id: Number(a.assignment_id),
        class_id: Number(a.class_id) || 1,
        subject_id: Number(a.subject_id) || 1,
        title: a.title || `Assignment ${a.assignment_id}`,
        description: null,
        due_date: formatDate(a.due_date, new Date()),
        max_marks: Number(a.max_marks) || 100,
        created_at: new Date(),
      }));
    await db.collection("Assignments").insertMany(assignmentDocs, { ordered: true });

    const gradeDocs = grades
      .filter((g) => Number(g.grade_id))
      .map((g) => ({
        _id: Number(g.grade_id),
        id: Number(g.grade_id),
        student_id: Number(g.student_id),
        assignment_id: Number(g.assignment_id),
        marks_obtained: Number(g.marks_obtained) || 0,
        graded_at: formatDate(g.graded_at, new Date()),
      }));
    await db.collection("Grades").insertMany(gradeDocs, { ordered: true });

    const attendanceDocs = attendance
      .filter((a) => Number(a.attendance_id))
      .map((a) => ({
        _id: Number(a.attendance_id),
        id: Number(a.attendance_id),
        student_id: Number(a.student_id),
        class_id: Number(a.class_id) || 1,
        date: formatDate(a.date, new Date()),
        status: a.status || "Present",
        created_at: new Date(),
      }));
    await db.collection("Attendance").insertMany(attendanceDocs, { ordered: true });

    const financialDocs = financials
      .filter((f) => Number(f.record_id))
      .map((f) => ({
        _id: Number(f.record_id),
        id: Number(f.record_id),
        student_id: Number(f.student_id) || null,
        amount: Number(f.amount) || 0,
        type: f.type || "Fee",
        status: f.status || "Completed",
        description: null,
        recorded_at: new Date(),
      }));
    await db.collection("FinancialRecords").insertMany(financialDocs, { ordered: true });

    console.log("Seeding Academic Ledger + verification...");
    let ledgerId = 1;
    let previousHash = null;
    const ledgerDocs = [];
    const verifyDocs = [];
    for (const s of studentDocs) {
      const events = [
        { event_type: "StudentProfileUpdate", event_data: { action: "seed", reason: "Initial profile import" } },
        { event_type: "Grade", event_data: { action: "seed", reason: "Initial grade import" } },
        { event_type: "AttendanceSummary", event_data: { action: "seed", reason: "Initial attendance import" } },
      ];
      for (const ev of events) {
        const currentHash = chainHash(previousHash, {
          event_type: ev.event_type,
          student_id: s._id,
          event_data: ev.event_data,
        });
        ledgerDocs.push({
          _id: ledgerId,
          id: ledgerId,
          event_type: ev.event_type,
          student_id: s._id,
          event_data: ev.event_data,
          previous_hash: previousHash,
          current_hash: currentHash,
          timestamp: new Date(),
        });
        verifyDocs.push({
          _id: ledgerId,
          id: ledgerId,
          ledger_id: ledgerId,
          verification_token: randomToken(),
          verified_by: "System",
          verified_at: new Date(),
        });
        previousHash = currentHash;
        ledgerId += 1;
      }
    }
    await db.collection("AcademicLedger").insertMany(ledgerDocs, { ordered: true });
    await db.collection("LedgerVerification").insertMany(verifyDocs, { ordered: true });

    await createIndexes(db);

    const names = [
      "Users",
      "Students",
      "Teachers",
      "Parents",
      "Classes",
      "Subjects",
      "ClassSubjects",
      "Enrollments",
      "Assignments",
      "Grades",
      "Attendance",
      "FinancialRecords",
      "AcademicLedger",
      "LedgerVerification",
      "ParentStudent",
    ];
    console.log("Import complete. Counts:");
    for (const n of names) {
      // eslint-disable-next-line no-await-in-loop
      const c = await db.collection(n).countDocuments();
      console.log(`${n}: ${c}`);
    }
  } finally {
    await client.close();
  }
}

run().catch((e) => {
  console.error("Mongo dataset import failed:", e);
  process.exit(1);
});

