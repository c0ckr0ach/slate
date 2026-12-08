export type UserRole = "teacher" | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
}

export interface Classroom {
  id: string;
  title: string;
  subject: string;
  code: string;
  teacherId: string;
  teacherName: string;
  students: number;
  createdAt: string;
}

export interface ClassSession {
  id: string;
  classroomId: string;
  classroomTitle: string;
  title: string;
  startsAt: string;
  endsAt: string;
  status: "upcoming" | "live" | "completed";
  students: number;
}

export interface AttendanceRecord {
  sessionId: string;
  courseId: string;
  studentId: string;
  student: string;
  classroom: string;
  session: string;
  date: string;
  status: "present" | "absent";
}

export interface EnrolledStudent {
  id: string;
  name: string;
  email: string;
  classroom: string;
}
