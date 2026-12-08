import { BookOpen, Plus, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import ClassroomCard from "../components/ClassroomCard";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { classroomService } from "../services/api";

export default function ClassroomsPage() {
  const { user } = useApp();
  const activeUser = user;
  const { data: courses, error, loading, retry } = useResource(
    () => activeUser ? classroomService.list(activeUser) : Promise.resolve([]),
    [activeUser?.id],
  );
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const visible = useMemo(
    () => (courses ?? []).filter((course) => `${course.title} ${course.subject} ${course.code}`.toLowerCase().includes(query.toLowerCase())),
    [courses, query],
  );

  if (loading) return <LoadingState label="Loading courses..." />;
  if (error || !courses) return <ErrorState message={error || "Courses are unavailable."} onRetry={retry} />;

  const createCourse = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeUser) return;
    setBusy(true);
    setFormError("");
    try {
      await classroomService.create({ title: title.trim(), subject: subject.trim(), code: code.trim(), teacherId: activeUser.id });
      setTitle("");
      setSubject("");
      setCode("");
      setCreateOpen(false);
      retry();
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : "Course could not be created.");
    } finally {
      setBusy(false);
    }
  };

  const joinCourse = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeUser) return;
    setBusy(true);
    setFormError("");
    try {
      await classroomService.enrollByCode(joinCode.trim(), activeUser.id);
      setJoinCode("");
      retry();
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : "Could not join this course.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><span className="welcome-date">LIBRARY / COURSES</span><h1>{activeUser?.role === "teacher" ? "Courses you teach." : "Your courses."}</h1><p>Each course has its own place, roster, and schedule.</p></div>
        {activeUser?.role === "teacher"
          ? <button className="button button-blue" onClick={() => setCreateOpen(true)}><Plus size={16} />Create course</button>
          : <form className="join-course-form" onSubmit={joinCourse}><input aria-label="Course code" placeholder="Enter course code" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} required /><button className="button button-blue" disabled={busy}>Join course</button></form>}
      </section>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <div className="list-toolbar"><label className="list-search"><Search size={16} /><input placeholder="Search title, subject, or code" value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className="results-count">{visible.length} {visible.length === 1 ? "course" : "courses"}</span></div>
      {visible.length
        ? <div className="course-list course-list-grid">{visible.map((course, index) => <ClassroomCard key={course.id} classroom={course} index={index} />)}</div>
        : <EmptyState icon={<BookOpen size={22} />} title={query ? "No matching courses" : "No courses here yet"} description={query ? "Try a different title, subject, or course code." : activeUser?.role === "teacher" ? "Create your first course to begin." : "Enter a course code to enroll and see it here."} action={activeUser?.role === "teacher" ? <button className="button button-outline" onClick={() => setCreateOpen(true)}>Create course</button> : <Users size={16} />} />}
      {createOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
        <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
          <button className="modal-close" onClick={() => setCreateOpen(false)} aria-label="Close dialog">×</button>
          <span className="section-kicker">NEW COURSE</span><h2 id="create-title">Add to your library.</h2><p>Set a title, subject, and enrollment code.</p>
          <form onSubmit={createCourse}>
            <label>Course title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
            <label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} required /></label>
            <label>Enrollment code<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={24} required /></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setCreateOpen(false)}>Cancel</button><button type="submit" className="button button-blue" disabled={busy}>{busy ? "Saving..." : "Create course"}</button></div>
          </form>
        </section>
      </div>}
    </div>
  );
}
