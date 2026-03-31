import "dotenv/config";
import mysql from "mysql2/promise";
import { MongoClient } from "mongodb";

function env(name, fallback) {
  const v = process.env[name];
  return v === undefined || v === "" ? fallback : v;
}

function parseMaybeJson(value) {
  if (value === null || value === undefined) return value;
  if (Buffer.isBuffer(value)) return value.toString("utf8");
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!trimmed) return value;
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function asDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function normalizeRow(table, row) {
  const out = { ...row };

  // MySQL driver can return Buffers for JSON/TEXT depending on config.
  if (table === "AcademicLedger" && out.event_data !== undefined) {
    out.event_data = parseMaybeJson(out.event_data);
  }
  if (table === "AuditLogs" && out.payload !== undefined) {
    out.payload = parseMaybeJson(out.payload);
  }

  // Consistent timestamps as Date
  const dateFields = {
    Users: ["created_at"],
    Students: ["date_of_birth", "enrollment_date", "created_at"],
    Teachers: ["hire_date", "created_at"],
    Parents: ["created_at"],
    Classes: ["created_at"],
    Subjects: ["created_at"],
    Enrollments: ["enrolled_at"],
    Attendance: ["date", "created_at"],
    Assignments: ["due_date", "created_at"],
    Grades: ["graded_at"],
    FinancialRecords: ["recorded_at"],
    TrajectoryMetrics: ["calculated_at"],
    PredictabilityIndex: ["analysis_date"],
    AcademicLedger: ["timestamp"],
    LedgerVerification: ["verified_at"],
    AuditLogs: ["created_at"],
  };

  const fields = dateFields[table] || [];
  for (const f of fields) {
    if (f in out) out[f] = asDate(out[f]);
  }

  return out;
}

function collectionName(table) {
  // Keep same names as MySQL tables for minimal mental mapping.
  return table;
}

function buildMongoId(table, row) {
  if (row.id !== undefined && row.id !== null) return Number(row.id);
  if (table === "ParentStudent") return `${row.parent_id}:${row.student_id}`;
  return undefined;
}

async function ensureIndexes(mdb) {
  await mdb.collection("Users").createIndex({ email: 1 }, { unique: true });
  await mdb.collection("Subjects").createIndex({ code: 1 }, { unique: true, sparse: true });
  await mdb.collection("LedgerVerification").createIndex({ verification_token: 1 }, { unique: true });
  await mdb.collection("AcademicLedger").createIndex({ student_id: 1, timestamp: 1 });
  await mdb.collection("Grades").createIndex({ student_id: 1, assignment_id: 1 });
  await mdb.collection("Attendance").createIndex({ student_id: 1, class_id: 1, date: 1 });
  await mdb.collection("FinancialRecords").createIndex({ student_id: 1, recorded_at: 1 });
  await mdb.collection("Enrollments").createIndex({ student_id: 1, class_id: 1 }, { unique: false });
  await mdb.collection("ParentStudent").createIndex({ parent_id: 1, student_id: 1 }, { unique: true });
}

async function main() {
  const mysqlConfig = {
    host: env("MYSQL_HOST", "127.0.0.1"),
    port: Number(env("MYSQL_PORT", "3306")),
    user: env("MYSQL_USER", "sis_user"),
    password: env("MYSQL_PASSWORD", "sis_password"),
    database: env("MYSQL_DATABASE", "school_sis"),
  };
  const mongoUri = env(
    "MONGODB_URI",
    "mongodb+srv://balashankar_db_user:12345678pass@cluster0.k9r3u9v.mongodb.net/school_sis?retryWrites=true&w=majority&appName=Cluster0"
  );

  const mysqlCandidates = [
    mysqlConfig,
    {
      ...mysqlConfig,
      user: env("MYSQL_ROOT_USER", "root"),
      password: env("MYSQL_ROOT_PASSWORD", "rootpassword"),
    },
  ];

  let mysqlConn;
  let lastErr;
  for (const cfg of mysqlCandidates) {
    try {
      // eslint-disable-next-line no-console
      console.log(`Connecting to MySQL ${cfg.user}@${cfg.host}:${cfg.port}/${cfg.database} ...`);
      mysqlConn = await mysql.createConnection(cfg);
      lastErr = undefined;
      break;
    } catch (e) {
      lastErr = e;
    }
  }
  if (!mysqlConn) {
    throw lastErr || new Error("Failed to connect to MySQL");
  }

  const mongo = new MongoClient(mongoUri, { maxPoolSize: 20 });
  await mongo.connect();
  const mdb = mongo.db() || mongo.db(mysqlConfig.database);

  try {
    const [tables] = await mysqlConn.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = ? ORDER BY table_name",
      [mysqlConfig.database]
    );
    const tableNames = tables.map((t) => t.TABLE_NAME);

    // Copy each table into its matching collection.
    for (const table of tableNames) {
      const coll = mdb.collection(collectionName(table));

      // Idempotent-ish: clear existing collection first to avoid duplicates.
      await coll.deleteMany({});

      const [rows] = await mysqlConn.query(`SELECT * FROM \`${table}\``);
      if (!rows.length) continue;

      const docs = rows.map((r) => {
        const normalized = normalizeRow(table, r);
        const _id = buildMongoId(table, normalized);
        if (_id !== undefined) {
          return { ...normalized, _id, id: normalized.id ?? _id };
        }
        return normalized;
      });

      // Insert in chunks to stay within BSON limits.
      const chunkSize = 1000;
      for (let i = 0; i < docs.length; i += chunkSize) {
        const chunk = docs.slice(i, i + chunkSize);
        await coll.insertMany(chunk, { ordered: false });
      }
    }

    await ensureIndexes(mdb);

    // Basic sanity counts
    const critical = [
      "Users",
      "Students",
      "Teachers",
      "Parents",
      "Grades",
      "Attendance",
      "FinancialRecords",
      "AcademicLedger",
      "LedgerVerification",
      "AuditLogs",
      "Assignments",
      "Subjects",
      "Classes",
      "Enrollments",
      "ParentStudent",
      "TrajectoryMetrics",
      "PredictabilityIndex",
      "SubjectInfluenceGraph",
    ];

    const summary = {};
    for (const t of critical) {
      summary[t] = await mdb.collection(t).countDocuments();
    }

    // eslint-disable-next-line no-console
    console.log("Migration complete. Document counts:", summary);
  } finally {
    await mysqlConn.end();
    await mongo.close();
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Migration failed:", e);
  process.exit(1);
});

