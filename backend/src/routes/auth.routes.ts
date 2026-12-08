import { Router } from "express";
import { query } from "../config/database.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

const router = Router();

router.post("/register", async (request, response, next) => {
  try {
    const { name, email, password, role } = request.body as {
      name?: string;
      email?: string;
      password?: string;
      role?: "teacher" | "student";
    };

    if (!name?.trim() || !email?.trim() || !password || !role) {
      response.status(400).json({ error: { message: "Name, email, password, and role are required" } });
      return;
    }
    if (role !== "teacher" && role !== "student") {
      response.status(400).json({ error: { message: "Role must be teacher or student" } });
      return;
    }
    if (password.length < 8) {
      response.status(400).json({ error: { message: "Password must be at least 8 characters" } });
      return;
    }

    const result = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name.trim(), email.trim().toLowerCase(), hashPassword(password), role],
    );
    response.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23505") {
      response.status(409).json({ error: { message: "A user with this email already exists" } });
      return;
    }
    next(error);
  }
});

router.post("/login", async (request, response, next) => {
  try {
    const { email, password } = request.body as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      response.status(400).json({ error: { message: "Email and password are required" } });
      return;
    }

    const result = await query(
      `SELECT id, name, email, password_hash, role, created_at
       FROM users WHERE email = $1`,
      [email.trim().toLowerCase()],
    );
    const user = result.rows[0] as
      | { id: string; name: string; email: string; password_hash: string; role: "teacher" | "student"; created_at: Date }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      response.status(401).json({ error: { message: "Invalid email or password" } });
      return;
    }

    response.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
