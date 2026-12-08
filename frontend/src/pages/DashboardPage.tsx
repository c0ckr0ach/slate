import { ArrowRight, BookOpen, CalendarDays, CheckCheck, Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { attendanceService, classroomService, sessionService, studentService } from "../services/api";
import ClassroomCard from "../components/ClassroomCard";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import useResource from "../hooks/useResource";

export default function DashboardPage() {
  const { user } = useApp();
  const activeUser = user;
  const { data, error, loading, retry } = useResource(async () => {
    if (!activeUser) return null;
    const [courses, sessions, attendance, students] = await Promise.all([
      classroomService.list(activeUser),
      sessionService.list(activeUser),
      attendanceService.list(activeUser),
      activeUser.role === "teacher" ? studentService.list(activeUser.id) : Promise.resolve([]),
    ]);
    return { courses, sessions, attendance, students };
  }, [activeUser?.id]);

  if (loading) return <LoadingState label="Loading your Slate workspace..." />;
  if (error || !data) return <ErrorState message={error || "Workspace data is unavailable."} onRetry={retry} />;

  const nextSession = data.sessions.find((session) => session.status !== "completed");
  const present = data.attendance.filter((record) => record.status === "present").length;
  const attendanceRate = data.attendance.length ? `${Math.round((present / data.attendance.length) * 100)}%` : "—";
  const stats = activeUser?.role === "teacher"
    ? [
      { label: "Courses taught", value: data.courses.length, icon: <BookOpen size={17} /> },
      { label: "Enrolled students", value: new Set(data.students.map((student) => student.id)).size, icon: <Users size={17} /> },
      { label: "Scheduled classes", value: data.sessions.length, icon: <CalendarDays size={17} /> },
      { label: "Attendance recorded", value: attendanceRate, icon: <CheckCheck size={17} /> },
    ]
    : [
      { label: "Courses enrolled", value: data.courses.length, icon: <BookOpen size={17} /> },
      { label: "Upcoming classes", value: data.sessions.filter((session) => session.status === "upcoming").length, icon: <CalendarDays size={17} /> },
      { label: "Classes recorded", value: data.attendance.length, icon: <CheckCheck size={17} /> },
      { label: "Attendance", value: attendanceRate, icon: <Users size={17} /> },
    ];

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><span className="welcome-date">YOUR SPACE / {activeUser?.role?.toUpperCase()}</span><h1>Welcome, {activeUser?.name.split(" ")[0]}.</h1><p>Your courses and classes, all in one place.</p></div>
        {activeUser?.role === "teacher" && <Link className="button button-blue" to="/app/classrooms"><Plus size={16} />New course</Link>}
      </section>
      <section className="stat-grid" aria-label="Workspace summary">
        {stats.map((stat) => <article className="stat-card" key={stat.label}><span className="stat-icon">{stat.icon}</span><span className="stat-label">{stat.label}</span><strong className="stat-value">{stat.value}</strong></article>)}
      </section>
      <div className="dashboard-columns">
        <section>
          <div className="section-heading"><div><span className="section-kicker">LIBRARY</span><h2>{activeUser?.role === "teacher" ? "Courses you teach" : "Your courses"}</h2></div><Link to="/app/classrooms" className="text-link">All courses <ArrowRight size={15} /></Link></div>
          {data.courses.length
            ? <div className="course-list">{data.courses.slice(0, 4).map((course, index) => <ClassroomCard key={course.id} classroom={course} index={index} />)}</div>
            : <EmptyState icon={<BookOpen size={21} />} title="No courses yet" description={activeUser?.role === "teacher" ? "Create a course to start building your teaching space." : "Join a course with its code to see it here."} action={<Link className="button button-outline" to="/app/classrooms">{activeUser?.role === "teacher" ? "Create a course" : "Browse my courses"}</Link>} />}
        </section>
        <aside className="side-column">
          <div className="section-heading"><div><span className="section-kicker">NEXT UP</span><h2>Class schedule</h2></div><Link to="/app/schedule" aria-label="View schedule"><ArrowRight size={15} /></Link></div>
          {nextSession ? <article className="next-session">
            <span className="session-date">{new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date(nextSession.startsAt))}</span>
            <div className="session-details"><span className={`status-mark ${nextSession.status}`} />{nextSession.status.toUpperCase()}<h3>{nextSession.title}</h3><p>{nextSession.classroomTitle}</p><time>{new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(nextSession.startsAt))}</time></div>
            <Link to={`/app/live/${nextSession.id}`} className="button button-outline">Open class <ArrowRight size={14} /></Link>
          </article> : <EmptyState icon={<CalendarDays size={20} />} title="Nothing scheduled" description="Your upcoming classes will appear here when sessions are added." action={activeUser?.role === "teacher" ? <Link className="text-link" to="/app/schedule">Schedule a class <ArrowRight size={14} /></Link> : undefined} />}
          <div className="workspace-note"><span>SLATE NOTE</span><p>Clear lists. Real progress. One class at a time.</p></div>
        </aside>
      </div>
    </div>
  );
}
