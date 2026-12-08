import { ArrowLeft, ArrowUpRight, CalendarDays, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { classroomService, sessionService } from "../services/api";

export default function ClassroomDetailPage() {
  const { user } = useApp();
  const activeUser = user;
  const { id = "" } = useParams();
  const { data, error, loading, retry } = useResource(async () => {
    if (!activeUser) return null;
    const [course, sessions, students] = await Promise.all([
      classroomService.get(id),
      sessionService.list(activeUser),
      activeUser.role === "teacher" ? classroomService.students(id) : Promise.resolve([]),
    ]);
    return { course, sessions: sessions.filter((session) => session.classroomId === id), students };
  }, [id, activeUser?.id]);

  if (loading) return <LoadingState label="Loading course..." />;
  if (error || !data) return <ErrorState message={error || "This course is unavailable."} onRetry={retry} />;
  const { course, sessions, students } = data;

  return (
    <div className="page-stack">
      <Link to="/app/classrooms" className="back-link"><ArrowLeft size={15} /> Courses</Link>
      <section className="course-detail-header">
        <div className="course-art course-art-large"><span>{course.subject.toUpperCase()} / {course.code}</span><strong>{course.title}</strong></div>
        <div className="course-detail-copy"><span className="section-kicker">{course.subject} / COURSE</span><h1>{course.title}</h1><p>{activeUser?.role === "teacher" ? "A clear space for lessons, students, and progress." : `Taught by ${course.teacherName || "your instructor"}.`}</p><div className="course-detail-meta"><span><Users size={16} />{course.students} enrolled</span><span>{course.code}</span></div></div>
      </section>
      <div className="detail-columns">
        <section className="panel">
          <div className="section-heading"><div><span className="section-kicker">ROSTER</span><h2>Students enrolled <span className="small-count">{activeUser?.role === "teacher" ? students.length : course.students}</span></h2></div></div>
          {activeUser?.role !== "teacher"
            ? <p className="muted-copy">Your course roster is managed by the teacher.</p>
            : students.length
              ? <div className="plain-list">{students.map((student) => <article className="list-row" key={student.id}><span className="avatar">{student.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><div><strong>{student.name}</strong><small>{student.email}</small></div></article>)}</div>
              : <EmptyState icon={<Users size={20} />} title="No students enrolled" description="Share the course code to let students join." />}
        </section>
        <section className="panel">
          <div className="section-heading"><div><span className="section-kicker">SESSIONS</span><h2>Class schedule</h2></div><Link to="/app/schedule" aria-label="Open schedule"><ArrowUpRight size={16} /></Link></div>
          {sessions.length
            ? <div className="plain-list">{sessions.map((session) => <Link className="list-row" key={session.id} to={`/app/live/${session.id}`}><span className="list-row-icon"><CalendarDays size={16} /></span><div><strong>{session.title}</strong><small>{new Date(session.startsAt).toLocaleString()}</small></div><span className="row-status">{session.status}</span></Link>)}</div>
            : <EmptyState icon={<CalendarDays size={20} />} title="No sessions yet" description="Scheduled classes for this course will appear here." action={activeUser?.role === "teacher" ? <Link className="text-link" to="/app/schedule">Add a class <ArrowUpRight size={14} /></Link> : undefined} />}
        </section>
      </div>
    </div>
  );
}
