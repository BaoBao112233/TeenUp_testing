"use client";

import { useEffect, useState } from "react";
import { api, Class, Student, Registration } from "@/lib/api";

const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

export default function RegisterTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number>(0);
  const [selectedClass, setSelectedClass] = useState<number>(0);
  const [myRegs, setMyRegs] = useState<Registration[]>([]);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = () => {
    api.students.list().then(setStudents).catch(console.error);
    api.classes.list().then(setClasses).catch(console.error);
  };
  useEffect(() => { load(); }, []);

  const loadRegs = (studentId: number) => {
    if (studentId)
      api.registrations.byStudent(studentId).then(setMyRegs).catch(console.error);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!selectedStudent || !selectedClass) {
      setMsg({ type: "error", text: "Vui lòng chọn học sinh và lớp học" });
      return;
    }
    try {
      await api.registrations.register(selectedClass, selectedStudent);
      setMsg({ type: "success", text: "Đăng ký lớp học thành công!" });
      loadRegs(selectedStudent);
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleCancel = async (regId: number) => {
    setMsg(null);
    try {
      const res = await api.registrations.cancel(regId);
      const refund = res.session_refunded ? " (đã hoàn 1 buổi)" : " (không hoàn buổi vì < 24h)";
      setMsg({ type: "success", text: `Đã hủy đăng ký${refund}` });
      loadRegs(selectedStudent);
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  const getClassName = (classId: number) =>
    classes.find(c => c.id === classId);

  return (
    <>
      <div className="card">
        <h2>Đăng ký Học sinh vào Lớp</h2>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleRegister}>
          <div className="form-grid">
            <div className="form-group">
              <label>Học sinh</label>
              <select
                value={selectedStudent}
                onChange={e => {
                  const id = Number(e.target.value);
                  setSelectedStudent(id);
                  loadRegs(id);
                }}
              >
                <option value={0} disabled>-- Chọn học sinh --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} (ID: {s.id})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Lớp học</label>
              <select value={selectedClass} onChange={e => setSelectedClass(Number(e.target.value))}>
                <option value={0} disabled>-- Chọn lớp --</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {DAYS[c.day_of_week]} {c.time_slot}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Đăng ký</button>
          </div>
        </form>
      </div>

      {selectedStudent > 0 && (
        <div className="card">
          <h2>Lịch đã đăng ký của học sinh</h2>
          <table>
            <thead>
              <tr><th>Reg ID</th><th>Lớp</th><th>Ngày</th><th>Giờ</th><th>Giáo viên</th><th></th></tr>
            </thead>
            <tbody>
              {myRegs.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "#94a3b8" }}>Chưa có đăng ký</td></tr>
              )}
              {myRegs.map(r => {
                const cls = getClassName(r.class_id);
                return (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{cls?.name ?? r.class_id}</td>
                    <td>{cls ? DAYS[cls.day_of_week] : "—"}</td>
                    <td>{cls?.time_slot ?? "—"}</td>
                    <td>{cls?.teacher_name ?? "—"}</td>
                    <td>
                      <button className="btn btn-danger" onClick={() => handleCancel(r.id)}>
                        Hủy
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
