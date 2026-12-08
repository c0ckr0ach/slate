import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/", async (request, response, next) => {
  try {
    const { courseId, sessionId, studentId, teacherId } = request.query;
    const filters: string[] = [];
    const values: string[] = [];
    if (typeof courseId === "string") {
      values.push(courseId);
      filters.push(`ar.course_id = $${values.length}`);
    }
    if (typeof sessionId === "string") {
      values.push(sessionId);
      filters.push(`ar.session_id = $${values.length}`);
    }
    if (typeof studentId === "string") {
      values.push(studentId);
      filters.push(`ar.student_id = $${values.length}`);
    }
    if (typeof teacherId === "string") {
      values.push(teacherId);
      filters.push(`c.teacher_id = $${values.length}`);
    }

    const result = await query(
      `SELECT ar.*, u.name AS student_name, c.title AS course_title,
              s.title AS session_title, s.starts_at
       FROM attendance_records ar
       JOIN users u ON u.id = ar.student_id
       JOIN courses c ON c.id = ar.course_id
       JOIN class_sessions s ON s.id = ar.session_id
       ${filters.length ? `WHERE ${filters.join(" AND ")}` : ""}
       ORDER BY ar.marked_at DESC`,
      values,
    );
    response.json({ attendance: result.rows });
  } catch (error) {
    next(error);
  }
});

router.put("/:sessionId/:studentId", async (request, response, next) => {
  try {
    const { status } = request.body as { status?: "present" | "absent" };
    if (status !== "present" && status !== "absent") {
      response.status(400).json({ error: { message: "Status must be present or absent" } });
      return;
    }

    const result = await query(
      `INSERT INTO attendance_records (session_id, course_id, student_id, status)
       SELECT s.id, s.course_id, $2, $3
       FROM class_sessions s
       WHERE s.id = $1
       ON CONFLICT (session_id, student_id)
       DO UPDATE SET status = EXCLUDED.status, marked_at = now()
       RETURNING *`,
      [request.params.sessionId, request.params.studentId, status],
    );
    if (result.rowCount === 0) {
      response.status(404).json({ error: { message: "Session not found" } });
      return;
    }
    response.json({ attendance: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
