import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/:id/students", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.email, string_agg(c.title, ', ' ORDER BY c.title) AS course_title
       FROM courses c
       JOIN course_enrollments ce ON ce.course_id = c.id AND ce.withdrawn_at IS NULL
       JOIN users u ON u.id = ce.student_id
       WHERE c.teacher_id = $1
       GROUP BY u.id, u.name, u.email
       ORDER BY u.name`,
      [request.params.id],
    );
    response.json({ students: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/courses-taught", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT c.* FROM courses c
       JOIN users u ON u.id = c.teacher_id AND u.role = 'teacher'
       WHERE c.teacher_id = $1
       ORDER BY c.title`,
      [request.params.id],
    );
    response.json({ courses: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/courses-enrolled", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT c.*, teacher.name AS teacher_name, ce.enrolled_at
       FROM course_enrollments ce
       JOIN courses c ON c.id = ce.course_id
       JOIN users teacher ON teacher.id = c.teacher_id
       WHERE ce.student_id = $1 AND ce.withdrawn_at IS NULL
       ORDER BY c.title`,
      [request.params.id],
    );
    response.json({ courses: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/attendance", async (request, response, next) => {
  try {
    const result = await query(
      `SELECT ar.session_id, ar.course_id, ar.student_id, ar.status, ar.marked_at,
              s.title AS session_title, s.starts_at, c.title AS course_title
       FROM attendance_records ar
       JOIN class_sessions s ON s.id = ar.session_id
       JOIN courses c ON c.id = ar.course_id
       WHERE ar.student_id = $1
       ORDER BY s.starts_at DESC`,
      [request.params.id],
    );
    response.json({ attendance: result.rows });
  } catch (error) {
    next(error);
  }
});

export default router;
