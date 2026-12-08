import { Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import { ErrorState, LoadingState } from "../components/RequestState";
import { useApp } from "../context/AppContext";
import useResource from "../hooks/useResource";
import { studentService } from "../services/api";

export default function StudentsPage() {
  const { user } = useApp();
  const [search, setSearch] = useState("");
  const { data: students, error, loading, retry } = useResource(
    () => user ? studentService.list(user.id) : Promise.resolve([]),
    [user?.id],
  );
  const visible = useMemo(() => (students ?? []).filter((student) =>
    `${student.name} ${student.email} ${student.classroom}`.toLowerCase().includes(search.toLowerCase()),
  ), [students, search]);

  if (loading) return <LoadingState label="Loading students..." />;
  if (error || !students) return <ErrorState message={error || "Student list is unavailable."} onRetry={retry} />;

  return (
    <div className="page-stack">
      <section className="welcome-row"><div><span className="welcome-date">TEACHING SPACE / ROSTER</span><h1>Students.</h1><p>Students enrolled in your courses, from the database.</p></div><span className="count-chip">{students.length} records</span></section>
      <div className="list-toolbar"><label className="list-search"><Search size={16} /><input placeholder="Search students or courses" value={search} onChange={(event) => setSearch(event.target.value)} /></label><span className="results-count">{visible.length} results</span></div>
      {visible.length
        ? <div className="panel plain-list">{visible.map((student) => <article className="list-row student-list-row" key={`${student.id}-${student.classroom}`}><span className="avatar">{student.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><div><strong>{student.name}</strong><small>{student.email}</small></div><span className="row-context">{student.classroom}</span></article>)}</div>
        : <EmptyState icon={<Users size={20} />} title={search ? "No matching students" : "No enrolled students"} description={search ? "Try another name, email, or course." : "Students will appear here after joining one of your courses."} />}
    </div>
  );
}
