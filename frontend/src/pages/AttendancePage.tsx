import { CheckCheck } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { attendanceService } from "../services/api";

export default function AttendancePage() {
  const { user } = useApp();
  const [course, setCourse] = useState("");
  const { data: attendance, error, loading, retry } = useResource(
    () => user ? attendanceService.list(user) : Promise.resolve([]),
    [user?.id],
  );
  const courses = useMemo(() => [...new Set((attendance ?? []).map((record) => record.classroom))].sort(), [attendance]);
  const records = (attendance ?? []).filter((record) => !course || record.classroom === course);
  const present = records.filter((record) => record.status === "present").length;
  const rate = records.length ? Math.round((present / records.length) * 100) : 0;

  if (loading) return <LoadingState label="Loading attendance..." />;
  if (error || !attendance) return <ErrorState message={error || "Attendance data is unavailable."} onRetry={retry} />;

  return (
    <div className="page-stack">
      <section className="welcome-row"><div><span className="welcome-date">WORKSPACE / RECORDS</span><h1>{user?.role === "teacher" ? "Attendance." : "Your attendance."}</h1><p>Attendance records saved for your classes.</p></div><div className="attendance-total"><strong>{rate}%</strong><span>{present} present / {records.length} recorded</span></div></section>
      <div className="list-toolbar"><span className="section-kicker">RECENT RECORDS</span><select value={course} onChange={(event) => setCourse(event.target.value)}><option value="">All courses</option>{courses.map((name) => <option key={name}>{name}</option>)}</select></div>
      {records.length
        ? <div className="panel attendance-list">
          <div className="table-head"><span>{user?.role === "teacher" ? "STUDENT" : "CLASS"}</span><span>SESSION</span><span>DATE</span><span>STATUS</span></div>
          {records.map((record) => <article className="table-row" key={`${record.sessionId}-${record.studentId}`}>
            <strong>{user?.role === "teacher" ? record.student : record.classroom}</strong>
            <span>{record.session}</span>
            <time>{record.date ? new Date(record.date).toLocaleString() : "—"}</time>
            <span className={`attendance-pill ${record.status}`}>{record.status}</span>
          </article>)}
        </div>
        : <EmptyState icon={<CheckCheck size={21} />} title="No attendance records" description="Records will appear here after attendance is marked for a class." />}
    </div>
  );
}
