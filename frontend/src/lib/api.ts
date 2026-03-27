const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(
      typeof err.detail === "string"
        ? err.detail
        : JSON.stringify(err.detail)
    );
  }
  return res.json();
}

// ─── Types ────────────────────────────────────────────────────────────────
export interface Parent {
  id: number;
  name: string;
  phone: string;
  email: string;
}

export interface Student {
  id: number;
  name: string;
  dob: string;
  gender: string;
  current_grade: string;
  parent_id: number;
  parent: Parent;
}

export interface Class {
  id: number;
  name: string;
  subject: string;
  day_of_week: number;
  time_slot: string;
  teacher_name: string;
  max_students: number;
}

export interface Registration {
  id: number;
  class_id: number;
  student_id: number;
  registered_at: string;
}

export interface Subscription {
  id: number;
  student_id: number;
  package_name: string;
  start_date: string;
  end_date: string;
  total_sessions: number;
  used_sessions: number;
  remaining_sessions: number;
}

// ─── Parents ──────────────────────────────────────────────────────────────
export const api = {
  parents: {
    list: () => request<Parent[]>("/api/parents"),
    create: (data: Omit<Parent, "id">) =>
      request<Parent>("/api/parents", { method: "POST", body: JSON.stringify(data) }),
  },
  students: {
    list: () => request<Student[]>("/api/students"),
    create: (data: Omit<Student, "id" | "parent">) =>
      request<Student>("/api/students", { method: "POST", body: JSON.stringify(data) }),
  },
  classes: {
    list: (day?: number) =>
      request<Class[]>(day !== undefined ? `/api/classes?day=${day}` : "/api/classes"),
    create: (data: Omit<Class, "id">) =>
      request<Class>("/api/classes", { method: "POST", body: JSON.stringify(data) }),
  },
  registrations: {
    register: (classId: number, studentId: number) =>
      request<Registration>(`/api/classes/${classId}/register`, {
        method: "POST",
        body: JSON.stringify({ student_id: studentId }),
      }),
    cancel: (registrationId: number) =>
      request<{ detail: string; session_refunded: boolean }>(
        `/api/registrations/${registrationId}`,
        { method: "DELETE" }
      ),
    byStudent: (studentId: number) =>
      request<Registration[]>(`/api/students/${studentId}/registrations`),
  },
  subscriptions: {
    list: () => request<Subscription[]>("/api/subscriptions"),
    create: (data: Omit<Subscription, "id" | "remaining_sessions">) =>
      request<Subscription>("/api/subscriptions", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    use: (id: number) =>
      request<Subscription>(`/api/subscriptions/${id}/use`, { method: "PATCH" }),
  },
};
