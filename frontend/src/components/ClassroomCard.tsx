import { ArrowUpRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { Classroom } from "../types";

export default function ClassroomCard({ classroom, index = 0 }: { classroom: Classroom; index?: number }) {
  return (
    <Link to={`/app/classrooms/${classroom.id}`} className="course-card">
      <div className="course-art"><span>COURSE / {String(index + 1).padStart(2, "0")}</span><strong>{classroom.code}</strong></div>
      <div className="course-copy">
        <div className="course-overline">{classroom.subject}</div>
        <div className="course-title-row"><h3>{classroom.title}</h3><ArrowUpRight size={17} /></div>
        <div className="course-meta">
          <span>{classroom.teacherName || "Your course"}</span>
          <span><Users size={14} />{classroom.students}</span>
        </div>
      </div>
    </Link>
  );
}
