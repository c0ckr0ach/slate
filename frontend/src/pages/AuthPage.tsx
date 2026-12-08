import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useApp } from "../context/AppContext";
import { authService } from "../services/api";
import type { UserRole } from "../types";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const [role, setRole] = useState<UserRole>("teacher");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user, signIn } = useApp();
  const navigate = useNavigate();
  if (user) return <Navigate to="/app" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const account = mode === "register"
        ? await authService.register(name.trim(), email.trim(), password, role)
        : await authService.login(email.trim(), password);
      signIn(account);
      navigate("/app");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to authenticate with Slate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Link to="/" className="landing-brand"><span className="brand-mark"><GraduationCap size={19} /></span>slate</Link>
        <Link to="/" className="text-link"><ArrowLeft size={15} /> Home</Link>
      </header>
      <section className="auth-card">
        <span className="section-kicker">{mode === "login" ? "WELCOME BACK" : "START WITH SLATE"}</span>
        <h1>{mode === "login" ? "Sign in." : "Create your account."}</h1>
        <p>{mode === "login" ? "Your learning space is ready when you are." : "A focused space for your courses and classes."}</p>
        <form onSubmit={submit}>
          {mode === "register" && <>
            <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>
            <fieldset className="role-options">
              <legend>Account type</legend>
              <label className={`role-option ${role === "teacher" ? "selected" : ""}`}><input type="radio" name="role" value="teacher" checked={role === "teacher"} onChange={() => setRole("teacher")} /><span>Teacher</span></label>
              <label className={`role-option ${role === "student" ? "selected" : ""}`}><input type="radio" name="role" value="student" checked={role === "student"} onChange={() => setRole("student")} /><span>Student</span></label>
            </fieldset>
          </>}
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 8 : undefined} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-blue auth-submit" type="submit" disabled={loading}>{loading ? "Connecting..." : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">{mode === "login" ? "New to Slate?" : "Already have an account?"} <Link to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
      </section>
      <p className="auth-footer">SLATE <span>·</span> A focused space for learning</p>
    </main>
  );
}
