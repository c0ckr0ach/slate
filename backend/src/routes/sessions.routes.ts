import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/", async (request, response, next) => {
  try {
    const { courseId, teacherId, studentId } = request.query;
    const filters: string[] = [];
    const values: string[] = [];
    if (typeof courseId === "string") {
      values.push(courseId);
      filters.push(`s.course_id = $${values.length}`);
    } else if (typeof teacherId === "string") {
      values.push(teacherId);
      filters.push(`c.teacher_id = $${values.length}`);
    } else if (typeof studentId === "string") {
      values.push(studentId);
      filters.push(`s.course_id IN (SELECT course_id FROM course_enrollments
                     WHERE student_id = $${values.length} AND withdrawn_at IS NULL)`);
    }
    const result = await query(
      `SELECT s.*, c.title AS course_title,
              (SELECT COUNT(*)::int FROM course_enrollments ce
               WHERE ce.course_id = c.id AND ce.withdrawn_at IS NULL) AS student_count
       FROM class_sessions s
       JOIN courses c ON c.id = s.course_id
       ${filters.length ? `WHERE ${filters.join(" AND ")}` : ""}
       ORDER BY s.starts_at DESC`,
      values,
    );
    response.json({ sessions: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const { courseId, title, startsAt, endsAt, status } = request.body as {
      courseId?: string;
      title?: string;
      startsAt?: string;
      endsAt?: string;
      status?: "upcoming" | "live" | "completed";
    };
    if (!courseId || !title?.trim() || !startsAt || !endsAt) {
      response.status(400).json({ error: { message: "courseId, title, startsAt, and endsAt are required" } });
      return;
    }
    if (status && !["upcoming", "live", "completed"].includes(status)) {
      response.status(400).json({ error: { message: "Invalid session status" } });
      return;
    }
    const result = await query(
      `WITH inserted AS (
         INSERT INTO class_sessions (course_id, title, starts_at, ends_at, status)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *
       )
       SELECT inserted.*, c.title AS course_title,
              (SELECT COUNT(*)::int FROM course_enrollments ce
               WHERE ce.course_id = c.id AND ce.withdrawn_at IS NULL) AS student_count
       FROM inserted
       JOIN courses c ON c.id = inserted.course_id`,
      [courseId, title.trim(), startsAt, endsAt, status ?? "upcoming"],
    );
    response.status(201).json({ session: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
