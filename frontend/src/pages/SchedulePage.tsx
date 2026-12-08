import { ArrowRight, CalendarDays, Clock3, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { classroomService, sessionService } from "../services/api";

export default function SchedulePage() {
  const { user } = useApp();
  const activeUser = user;
  const { data, error, loading, retry } = useResource(async () => {
    if (!activeUser) return null;
    const [sessions, courses] = await Promise.all([
      sessionService.list(activeUser),
      classroomService.list(activeUser),
    ]);
    return { sessions, courses };
  }, [activeUser?.id]);
  const [creating, setCreating] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  if (loading) return <LoadingState label="Loading schedule..." />;
  if (error || !data) return <ErrorState message={error || "Schedule data is unavailable."} onRetry={retry} />;
  const sessions = [...data.sessions].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));

  const createSession = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!courseId) {
      setFormError("Choose a course for this class.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await sessionService.create({
        courseId,
        title: title.trim(),
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
      });
      setTitle("");
      setStartsAt("");
      setEndsAt("");
      setCreating(false);
      retry();
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : "Class could not be scheduled.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><span className="welcome-date">WORKSPACE / SCHEDULE</span><h1>Schedule.</h1><p>Sessions scheduled for your courses.</p></div>
        {activeUser?.role === "teacher" && <button className="button button-blue" onClick={() => setCreating(true)} disabled={!data.courses.length}><Plus size={16} />Schedule class</button>}
      </section>
      {sessions.length
        ? <div className="schedule-list">{sessions.map((session) => <article className="schedule-item" key={session.id}>
          <div className="schedule-time"><strong>{new Date(session.startsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</strong><span>{new Date(session.startsAt).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</span></div>
          <div className="schedule-marker" />
          <div className="schedule-info"><span className={`status-mark ${session.status}`} />{session.status}<h2>{session.title}</h2><p>{session.classroomTitle}</p><small><Clock3 size={13} /> {new Date(session.startsAt).toLocaleString()} — {new Date(session.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></div>
          <Link className="button button-outline" to={`/app/live/${session.id}`}>Open class <ArrowRight size={14} /></Link>
        </article>)}</div>
        : <EmptyState icon={<CalendarDays size={21} />} title="No sessions scheduled" description={activeUser?.role === "teacher" ? "Schedule a class for one of your courses to get started." : "Your teachers' scheduled classes will appear here."} action={activeUser?.role === "teacher" && data.courses.length ? <button className="button button-outline" onClick={() => setCreating(true)}>Schedule a class</button> : undefined} />}
      {creating && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreating(false); }}>
        <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="schedule-title">
          <button className="modal-close" onClick={() => setCreating(false)} aria-label="Close dialog">×</button>
          <span className="section-kicker">SCHEDULE / NEW</span><h2 id="schedule-title">Add a class.</h2><p>Choose the course and session time.</p>
          <form onSubmit={createSession}>
            <label>Course<select value={courseId} onChange={(event) => setCourseId(event.target.value)} required><option value="">Select a course</option>{data.courses.map((course) => <option value={course.id} key={course.id}>{course.title}</option>)}</select></label>
            <label>Class title<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
            <label>Starts<input type="datetime-local" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} required /></label>
            <label>Ends<input type="datetime-local" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} required /></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setCreating(false)}>Cancel</button><button type="submit" className="button button-blue" disabled={busy}>{busy ? "Saving..." : "Save class"}</button></div>
          </form>
        </section>
      </div>}
    </div>
  );
}
