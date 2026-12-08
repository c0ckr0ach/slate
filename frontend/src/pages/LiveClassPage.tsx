import { ArrowLeft, Check, Clock3, Users, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { attendanceService, classroomService, sessionService } from "../services/api";
import type { AttendanceRecord } from "../types";

export default function LiveClassPage() {
  const { id = "" } = useParams();
  const { user } = useApp();
  const activeUser = user;
  const { data, error, loading, retry } = useResource(async () => {
    if (!activeUser) return null;
    const [sessions, attendance] = await Promise.all([
      sessionService.list(activeUser),
      attendanceService.list(activeUser),
    ]);
    const session = sessions.find((item) => item.id === id);
    if (!session) throw new Error("This class was not found in your schedule.");
    const students = activeUser.role === "teacher" ? await classroomService.students(session.classroomId) : [];
    return { session, attendance, students };
  }, [id, activeUser?.id]);
  const [savedStatus, setSavedStatus] = useState<Record<string, AttendanceRecord["status"]>>({});
  const [busyStudent, setBusyStudent] = useState("");
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingState label="Loading class records..." />;
  if (error || !data) return <ErrorState message={error || "Class details are unavailable."} onRetry={retry} />;

  const mark = async (studentId: string, status: AttendanceRecord["status"]) => {
    setBusyStudent(studentId);
    setActionError("");
    try {
      await attendanceService.mark(data.session.id, studentId, status);
      setSavedStatus((current) => ({ ...current, [studentId]: status }));
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Attendance could not be saved.");
    } finally {
      setBusyStudent("");
    }
  };
  const ownAttendance = data.attendance.find((record) => record.sessionId === data.session.id);

  return (
    <div className="page-stack">
      <Link to="/app/schedule" className="back-link"><ArrowLeft size={15} /> Schedule</Link>
      <section className="class-session-header">
        <div><span className="section-kicker">{data.session.classroomTitle} / CLASS</span><h1>{data.session.title}</h1><p><Clock3 size={15} />{new Date(data.session.startsAt).toLocaleString()} — {new Date(data.session.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p></div>
        <span className={`session-status ${data.session.status}`}>{data.session.status}</span>
      </section>
      {activeUser?.role === "teacher"
        ? <section className="panel roster-panel">
          <div className="section-heading"><div><span className="section-kicker">COURSE ROSTER</span><h2>Record attendance <span className="small-count">{data.students.length}</span></h2></div></div>
          {actionError && <p className="form-error" role="alert">{actionError}</p>}
          {data.students.length ? <div className="plain-list">{data.students.map((student) => {
            const existing = data.attendance.find((record) => record.sessionId === data.session.id && record.studentId === student.id)?.status;
            const status = savedStatus[student.id] ?? existing;
            return <article className="list-row attendance-roster-row" key={student.id}>
              <span className="avatar">{student.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
              <div><strong>{student.name}</strong><small>{student.email}</small></div>
              <div className="attendance-actions">
                <button className={`attendance-action ${status === "present" ? "selected" : ""}`} onClick={() => void mark(student.id, "present")} disabled={busyStudent === student.id} aria-label={`Mark ${student.name} present`}><Check size={14} />Present</button>
                <button className={`attendance-action ${status === "absent" ? "selected absent" : ""}`} onClick={() => void mark(student.id, "absent")} disabled={busyStudent === student.id} aria-label={`Mark ${student.name} absent`}><X size={14} />Absent</button>
              </div>
            </article>;
          })}</div> : <EmptyState icon={<Users size={20} />} title="No students enrolled" description="Once students join this course, you can record their attendance here." />}
        </section>
        : <section className="panel own-attendance">
          <span className="section-kicker">YOUR RECORD</span>
          <h2>{ownAttendance ? `Marked ${ownAttendance.status}.` : "Attendance not recorded yet."}</h2>
          <p>{ownAttendance ? "This record is saved for this class." : "Your teacher has not recorded your attendance for this class."}</p>
        </section>}
    </div>
  );
}
