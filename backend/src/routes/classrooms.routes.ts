import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/", async (request, response, next) => {
  try {
    const { teacherId, studentId } = request.query;
    const userId = typeof teacherId === "string" ? teacherId : typeof studentId === "string" ? studentId : undefined;
    const filter = typeof teacherId === "string"
      ? "c.teacher_id = $1"
      : typeof studentId === "string"
        ? "c.id IN (SELECT course_id FROM course_enrollments WHERE student_id = $1 AND withdrawn_at IS NULL)"
        : undefined;
    const result = await query(
      `SELECT c.*, u.name AS teacher_name,
              (SELECT COUNT(*)::int FROM course_enrollments ce
               WHERE ce.course_id = c.id AND ce.withdrawn_at IS NULL) AS student_count
       FROM courses c
       JOIN users u ON u.id = c.teacher_id
       ${filter ? `WHERE ${filter}` : ""}
       ORDER BY c.created_at DESC`,
      userId ? [userId] : [],
    );
    response.json({ courses: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get("/:courseId", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT c.*, u.name AS teacher_name,
              (SELECT COUNT(*)::int FROM course_enrollments ce
               WHERE ce.course_id = c.id AND ce.withdrawn_at IS NULL) AS student_count
       FROM courses c
       JOIN users u ON u.id = c.teacher_id
       WHERE c.id = $1`,
      [request.params.courseId],
    );
    if (!result.rows[0]) {
      response.status(404).json({ error: { message: "Course not found" } });
      return;
    }
    response.json({ course: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get("/:courseId/students", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.email, c.title AS course_title
       FROM course_enrollments ce
       JOIN users u ON u.id = ce.student_id
       JOIN courses c ON c.id = ce.course_id
       WHERE ce.course_id = $1 AND ce.withdrawn_at IS NULL
       ORDER BY u.name`,
      [request.params.courseId],
    );
    response.json({ students: result.rows });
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

router.post("/enroll", async (request, response, next) => {
  try {
    const { code, studentId } = request.body as { code?: string; studentId?: string };
    if (!code?.trim() || !studentId) {
      response.status(400).json({ error: { message: "Course code and studentId are required" } });
      return;
    }
    const result = await query(
      `INSERT INTO course_enrollments (course_id, student_id)
       SELECT id, $2 FROM courses WHERE upper(code) = upper($1)
       ON CONFLICT (course_id, student_id)
       DO UPDATE SET withdrawn_at = NULL
       RETURNING course_id`,
      [code.trim(), studentId],
    );
    if (!result.rows[0]) {
      response.status(404).json({ error: { message: "No course matches that code" } });
      return;
    }
    response.status(201).json({ courseId: result.rows[0].course_id });
  } catch (error) {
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
