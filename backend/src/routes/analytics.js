import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import { getDb } from "../utils/mongo.js";

dotenv.config();

export const analyticsRouter = express.Router();

const baseUrl = process.env.ANALYTICS_SERVICE_URL || "http://localhost:5000";

async function getStudentIdForUser(userId) {
  const db = await getDb();
  const student = await db.collection("Students").findOne({ user_id: userId }, { projection: { _id: 1 } });
  return student?._id ?? null;
}

async function getChildrenStudentIdsForParent(userId) {
  const db = await getDb();
  const parent = await db.collection("Parents").findOne({ user_id: userId }, { projection: { _id: 1 } });
  if (!parent) return [];
  const rows = await db.collection("ParentStudent").find({ parent_id: parent._id }, { projection: { student_id: 1 } }).toArray();
  return rows.map((r) => r.student_id);
}

async function ensureTeacherHasClassAccess(userId, classId) {
  const db = await getDb();
  const teacher = await db.collection("Teachers").findOne({ user_id: userId }, { projection: { _id: 1 } });
  if (!teacher) return false;
  const teacherId = teacher._id;

  // Homeroom teacher or subject teacher
  const homeroom = await db.collection("Classes").findOne({ _id: classId, homeroom_teacher_id: teacherId }, { projection: { _id: 1 } });
  if (homeroom) return true;
  const subjectTeacher = await db.collection("ClassSubjects").findOne({ class_id: classId, teacher_id: teacherId }, { projection: { _id: 1 } });
  return !!subjectTeacher;
}

analyticsRouter.get("/trajectory/:student_id", async (req, res) => {
  try {
    const requestedStudentId = Number(req.params.student_id);
    const { role, id: userId } = req.user;

    if (role === "Student") {
      const studentId = await getStudentIdForUser(userId);
      if (!studentId || studentId !== requestedStudentId) {
        return res.status(403).json({ message: "Students may only view their own analytics" });
      }
    } else if (role === "Parent") {
      const childrenIds = await getChildrenStudentIdsForParent(userId);
      if (!childrenIds.includes(requestedStudentId)) {
        return res.status(403).json({ message: "Parents may only view child analytics" });
      }
    }

    const { data } = await axios.get(
      `${baseUrl}/analytics/trajectory/${requestedStudentId}`
    );
    res.json(data);
  } catch (e) {
    res
      .status(500)
      .json({ message: "Failed to fetch trajectory analytics", error: e.message });
  }
});

analyticsRouter.get("/pci/:student_id", async (req, res) => {
  try {
    const requestedStudentId = Number(req.params.student_id);
    const { role, id: userId } = req.user;

    if (role === "Student") {
      const studentId = await getStudentIdForUser(userId);
      if (!studentId || studentId !== requestedStudentId) {
        return res.status(403).json({ message: "Students may only view their own analytics" });
      }
    } else if (role === "Parent") {
      const childrenIds = await getChildrenStudentIdsForParent(userId);
      if (!childrenIds.includes(requestedStudentId)) {
        return res.status(403).json({ message: "Parents may only view child analytics" });
      }
    }

    const { data } = await axios.get(`${baseUrl}/analytics/pci/${requestedStudentId}`);
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch PCI", error: e.message });
  }
});

analyticsRouter.get("/subject-dependency", async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    let studentIdParams = "";

    if (role === "Student") {
       const studentId = await getStudentIdForUser(userId);
       if (!studentId) return res.status(403).json({ message: "Student record not found" });
       studentIdParams = `?student_id=${studentId}`;
    } else if (["Admin", "Teacher", "Staff"].includes(role)) {
       if (req.query.student_id) {
           studentIdParams = `?student_id=${req.query.student_id}`;
       }
    } else {
      return res.status(403).json({ message: "Insufficient permissions for subject analytics" });
    }

    const { data } = await axios.get(`${baseUrl}/analytics/subject-dependency${studentIdParams}`);
    res.json(data);
  } catch (e) {
    res
      .status(500)
      .json({ message: "Failed to fetch subject dependency analytics", error: e.message });
  }
});

analyticsRouter.get("/class-trajectory", async (req, res) => {
  try {
    const { class_id } = req.query;
    const { role, id: userId } = req.user;

    if (!class_id) {
      return res.status(400).json({ message: "class_id is required" });
    }

    if (role === "Teacher") {
      const allowed = await ensureTeacherHasClassAccess(userId, Number(class_id));
      if (!allowed) {
        return res
          .status(403)
          .json({ message: "Teachers may only access analytics for their classes" });
      }
    } else if (!["Admin"].includes(role)) {
      return res.status(403).json({ message: "Insufficient permissions for class analytics" });
    }

    const { data } = await axios.get(`${baseUrl}/analytics/class-trajectory`, {
      params: { class_id },
    });
    res.json(data);
  } catch (e) {
    res
      .status(500)
      .json({ message: "Failed to fetch class trajectory", error: e.message });
  }
});

