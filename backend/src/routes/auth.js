import express from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { body, validationResult } from "express-validator";
import { getDb } from "../utils/mongo.js";
import { signJwt } from "../middleware/auth.js";

export const authRouter = express.Router();

const generateProfileHash = (student) => {
  const data = `${student.id}-${student.first_name}-${student.last_name}-H@shS@lt2026`;
  return crypto.createHash("sha256").update(data).digest("hex");
};

authRouter.post(
  "/login",
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    try {
      const db = await getDb();
      const user = await db
        .collection("Users")
        .findOne({ email }, { projection: { _id: 1, id: 1, email: 1, password_hash: 1, role: 1 } });

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const uid = user.id ?? user._id;
      const token = signJwt({ id: uid, email: user.email, role: user.role });
      return res.json({ token, role: user.role });
    } catch (e) {
      return res.status(500).json({ message: "Login failed", error: e.message });
    }
  }
);

authRouter.get("/profile-hash/:hash", async (req, res) => {
  try {
    const db = await getDb();
    const students = await db.collection("Students").find({}).toArray();
    const match = students.find((s) => generateProfileHash(s) === req.params.hash);
    if (!match) return res.status(404).json({ message: "No student found for this hash" });

    const grades = await db.collection("Grades").find({ student_id: match.id ?? match._id }).toArray();
    const attendance = await db
      .collection("Attendance")
      .find({ student_id: match.id ?? match._id })
      .toArray();

    const attRate = attendance.length
      ? Math.round((attendance.filter((a) => a.status === "Present").length / attendance.length) * 100)
      : 0;
    const avgGrade = grades.length
      ? Math.round((grades.reduce((sum, g) => sum + Number(g.marks_obtained || 0), 0) / grades.length) * 10) / 10
      : 0;

    res.json({
      student: match,
      stats: {
        attendanceRate: attRate,
        avgGrade: avgGrade,
        totalTests: grades.length,
      },
      recentGrades: grades.slice(0, 5),
    });
  } catch (e) {
    res.status(500).json({ message: "Verification failed", error: e.message });
  }
});

