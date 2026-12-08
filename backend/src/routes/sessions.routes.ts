import { Router } from "express";
import { query } from "../config/database.js";

const router = Router();

router.get("/", async (request, response, next) => {
  try {
    const { courseId } = request.query;
    const values = typeof courseId === "string" ? [courseId] : [];
    const result = await query(
      `SELECT s.*, c.title AS course_title
       FROM class_sessions s
       JOIN courses c ON c.id = s.course_id
       ${typeof courseId === "string" ? "WHERE s.course_id = $1" : ""}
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
      `INSERT INTO class_sessions (course_id, title, starts_at, ends_at, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [courseId, title.trim(), startsAt, endsAt, status ?? "upcoming"],
    );
    response.status(201).json({ session: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
