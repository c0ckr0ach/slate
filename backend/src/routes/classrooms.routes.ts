import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/", async (request, response, next) => {
  try {
    const { teacherId } = request.query;
    const values = typeof teacherId === "string" ? [teacherId] : [];
    const result = await query(
      `SELECT c.*, u.name AS teacher_name
       FROM courses c
       JOIN users u ON u.id = c.teacher_id
       ${typeof teacherId === "string" ? "WHERE c.teacher_id = $1" : ""}
       ORDER BY c.created_at DESC`,
      values,
    );
    response.json({ courses: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const { title, subject, code, teacherId } = request.body as {
      title?: string;
      subject?: string;
      code?: string;
      teacherId?: string;
    };
    if (!title?.trim() || !subject?.trim() || !code?.trim() || !teacherId) {
      response.status(400).json({ error: { message: "Title, subject, code, and teacherId are required" } });
      return;
    }
    const result = await query(
      `INSERT INTO courses (title, subject, code, teacher_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), subject.trim(), code.trim().toUpperCase(), teacherId],
    );
    response.status(201).json({ course: result.rows[0] });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23505") {
      response.status(409).json({ error: { message: "A course with this code already exists" } });
      return;
    }
    next(error);
  }
});

router.post("/:courseId/enrollments", async (request, response, next) => {
  try {
    const { studentId } = request.body as { studentId?: string };
    if (!studentId) {
      response.status(400).json({ error: { message: "studentId is required" } });
      return;
    }
    const result = await query(
      `INSERT INTO course_enrollments (course_id, student_id)
       VALUES ($1, $2)
       ON CONFLICT (course_id, student_id)
       DO UPDATE SET withdrawn_at = NULL
       RETURNING *`,
      [request.params.courseId, studentId],
    );
    response.status(201).json({ enrollment: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.delete("/:courseId/enrollments/:studentId", async (request, response, next) => {
  try {
    await query(
      `UPDATE course_enrollments
       SET withdrawn_at = COALESCE(withdrawn_at, now())
       WHERE course_id = $1 AND student_id = $2`,
      [request.params.courseId, request.params.studentId],
    );
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
