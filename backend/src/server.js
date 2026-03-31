import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import { getDb } from "./utils/mongo.js";
import { ensureDefaultUsers } from "./utils/ensureDefaultUsers.js";
import { authRouter } from "./routes/auth.js";
import { studentRouter } from "./routes/students.js";
import { teacherRouter } from "./routes/teachers.js";
import { classRouter } from "./routes/classes.js";
import { subjectRouter } from "./routes/subjects.js";
import { attendanceRouter } from "./routes/attendance.js";
import { gradesRouter } from "./routes/grades.js";
import { assignmentsRouter } from "./routes/assignments.js";
import { financeRouter } from "./routes/financial.js";
import { analyticsRouter } from "./routes/analytics.js";
import { ledgerRouter } from "./routes/ledger.js";
import { verifyJwt } from "./middleware/auth.js";
import { rbac } from "./middleware/rbac.js";
import { xssSanitizer } from "./middleware/security.js";
import { auditLogger } from "./middleware/audit.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json());
app.use(xssSanitizer);
app.use(morgan("combined"));

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  max: Number(process.env.RATE_LIMIT_MAX || 100),
});
app.use(limiter);

app.get("/health", async (_req, res) => {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    res.json({ status: "ok" });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
});

app.use("/auth", authRouter);

// Protected routes
app.use("/students", verifyJwt, rbac(["Admin", "Teacher", "IT Administrator", "Student", "Staff"]), studentRouter);
app.use("/teachers", verifyJwt, rbac(["Admin", "IT Administrator", "Staff"]), teacherRouter);
app.use("/classes", verifyJwt, rbac(["Admin", "Teacher", "IT Administrator", "Staff"]), classRouter);
app.use("/subjects", verifyJwt, rbac(["Admin", "Teacher", "IT Administrator", "Staff"]), subjectRouter);
app.use(
  "/attendance",
  verifyJwt,
  rbac(["Admin", "Teacher", "IT Administrator", "Student", "Staff"]),
  auditLogger("attendance"),
  attendanceRouter
);
app.use(
  "/grades",
  verifyJwt,
  rbac(["Admin", "Teacher", "IT Administrator", "Student", "Staff"]),
  auditLogger("grades"),
  gradesRouter
);
app.use("/assignments", verifyJwt, rbac(["Admin", "Teacher", "Staff"]), assignmentsRouter);
app.use("/financial-records", verifyJwt, rbac(["Admin", "Financial Officer", "Staff"]), financeRouter);
app.use("/analytics", verifyJwt, analyticsRouter);
app.use("/ledger", ledgerRouter);

const port = process.env.PORT || 4000;

async function start() {
  await getDb();
  await ensureDefaultUsers();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend server listening on port ${port}`);
  });
}

start().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Backend failed to start", e);
  process.exit(1);
});

