import type { AttendanceRecord, ClassSession, Classroom, EnrolledStudent, User, UserRole } from "../types";

const API_BASE = "/api/v1";

interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface ApiCourse {
  id: string;
  title: string;
  subject: string;
  code: string;
  teacher_id: string;
  teacher_name?: string;
  student_count?: number | string;
  created_at: string;
}

interface ApiSession {
  id: string;
  course_id: string;
  course_title: string;
  title: string;
  starts_at: string;
  ends_at: string;
  status: ClassSession["status"];
  student_count?: number | string;
}

interface ApiAttendance {
  session_id: string;
  course_id: string;
  student_id: string;
  student_name: string;
  course_title: string;
  session_title: string;
  starts_at?: string;
  marked_at?: string;
  status: AttendanceRecord["status"];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => undefined) as { error?: { message?: string } } | undefined;
    throw new Error(body?.error?.message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function mapUser(user: ApiUser): User {
  return {
    ...user,
    initials: user.name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase(),
  };
}

function mapCourse(course: ApiCourse): Classroom {
  return {
    id: course.id,
    title: course.title,
    subject: course.subject,
    code: course.code,
    teacherId: course.teacher_id,
    teacherName: course.teacher_name ?? "",
    students: Number(course.student_count ?? 0),
    createdAt: course.created_at,
  };
}

function mapSession(session: ApiSession): ClassSession {
  return {
    id: session.id,
    classroomId: session.course_id,
    classroomTitle: session.course_title,
    title: session.title,
    startsAt: session.starts_at,
    endsAt: session.ends_at,
    status: session.status,
    students: Number(session.student_count ?? 0),
  };
}

function mapAttendance(record: ApiAttendance): AttendanceRecord {
  return {
    sessionId: record.session_id,
    courseId: record.course_id,
    studentId: record.student_id,
    student: record.student_name,
    classroom: record.course_title,
    session: record.session_title,
    date: record.starts_at ?? record.marked_at ?? "",
    status: record.status,
  };
}

export const authService = {
  async login(email: string, password: string): Promise<User> {
    const result = await request<{ user: ApiUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    return mapUser(result.user);
  },
  async register(name: string, email: string, password: string, role: UserRole): Promise<User> {
    const result = await request<{ user: ApiUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role }),
    });
    return mapUser(result.user);
  },
};

export const classroomService = {
  async list(user: User): Promise<Classroom[]> {
    const filter = user.role === "teacher" ? "teacherId" : "studentId";
    const result = await request<{ courses: ApiCourse[] }>(`/classrooms?${filter}=${encodeURIComponent(user.id)}`);
    return result.courses.map(mapCourse);
  },
  async get(id: string): Promise<Classroom> {
    const result = await request<{ course: ApiCourse }>(`/classrooms/${encodeURIComponent(id)}`);
    return mapCourse(result.course);
  },
  async students(id: string): Promise<EnrolledStudent[]> {
    const result = await request<{ students: Array<{ id: string; name: string; email: string; course_title: string }> }>(
      `/classrooms/${encodeURIComponent(id)}/students`,
    );
    return result.students.map((student) => ({
      id: student.id,
      name: student.name,
      email: student.email,
      classroom: student.course_title,
    }));
  },
  async create(input: { title: string; subject: string; code: string; teacherId: string }): Promise<Classroom> {
    const result = await request<{ course: ApiCourse }>("/classrooms", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return mapCourse(result.course);
  },
  async enroll(courseId: string, studentId: string): Promise<void> {
    await request(`/classrooms/${encodeURIComponent(courseId)}/enrollments`, {
      method: "POST",
      body: JSON.stringify({ studentId }),
    });
  },
  async enrollByCode(code: string, studentId: string): Promise<void> {
    await request("/classrooms/enroll", {
      method: "POST",
      body: JSON.stringify({ code, studentId }),
    });
  },
};

export const sessionService = {
  async list(user: User): Promise<ClassSession[]> {
    const filter = user.role === "teacher" ? "teacherId" : "studentId";
    const result = await request<{ sessions: ApiSession[] }>(`/sessions?${filter}=${encodeURIComponent(user.id)}`);
    return result.sessions.map(mapSession);
  },
  async create(input: { courseId: string; title: string; startsAt: string; endsAt: string }): Promise<ClassSession> {
    const result = await request<{ session: ApiSession }>("/sessions", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return mapSession(result.session);
  },
};

export const attendanceService = {
  async list(user: User): Promise<AttendanceRecord[]> {
    const filter = user.role === "teacher" ? "teacherId" : "studentId";
    const result = await request<{ attendance: ApiAttendance[] }>(
      `/attendance?${filter}=${encodeURIComponent(user.id)}`,
    );
    return result.attendance.map(mapAttendance);
  },
  async mark(sessionId: string, studentId: string, status: AttendanceRecord["status"]): Promise<void> {
    await request(`/attendance/${encodeURIComponent(sessionId)}/${encodeURIComponent(studentId)}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },
};

export const studentService = {
  async list(teacherId: string): Promise<EnrolledStudent[]> {
    const result = await request<{ students: Array<{ id: string; name: string; email: string; course_title: string }> }>(
      `/users/${encodeURIComponent(teacherId)}/students`,
    );
    return result.students.map((student) => ({
      id: student.id,
      name: student.name,
      email: student.email,
      classroom: student.course_title,
    }));
  },
};
