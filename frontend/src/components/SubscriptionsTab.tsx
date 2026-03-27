"use client";

import { useEffect, useState } from "react";
import { api, Subscription, Student } from "@/lib/api";

export default function SubscriptionsTab() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState({
    student_id: 0,
    package_name: "",
    start_date: "",
    end_date: "",
    total_sessions: 10,
    used_sessions: 0,
  });
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = () => {
    api.subscriptions.list().then(setSubs).catch(console.error);
    api.students.list().then(setStudents).catch(console.error);
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.subscriptions.create({
        ...form,
        student_id: Number(form.student_id),
        total_sessions: Number(form.total_sessions),
        used_sessions: Number(form.used_sessions),
      });
      setMsg({ type: "success", text: "Tạo gói học thành công!" });
      setForm({ student_id: 0, package_name: "", start_date: "", end_date: "", total_sessions: 10, used_sessions: 0 });
      load();
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleUse = async (id: number) => {
    setMsg(null);
    try {
      await api.subscriptions.use(id);
      setMsg({ type: "success", text: "Đã trừ 1 buổi học" });
      load();
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  const getStudentName = (id: number) =>
    students.find(s => s.id === id)?.name ?? id;

  const statusBadge = (sub: Subscription) => {
    const today = new Date().toISOString().split("T")[0];
    if (sub.end_date < today)
      return <span className="badge badge-red">Hết hạn</span>;
    if (sub.remaining_sessions === 0)
      return <span className="badge badge-red">Hết buổi</span>;
    if (sub.remaining_sessions <= 3)
      return <span className="badge badge-yellow">Sắp hết</span>;
    return <span className="badge badge-green">Còn hiệu lực</span>;
  };

  return (
    <>
      <div className="card">
        <h2>Tạo Gói học</h2>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Học sinh</label>
              <select required value={form.student_id} onChange={e => setForm({ ...form, student_id: Number(e.target.value) })}>
                <option value={0} disabled>-- Chọn học sinh --</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Tên gói</label>
              <input required value={form.package_name} onChange={e => setForm({ ...form, package_name: e.target.value })} placeholder="Gói 20 buổi" />
            </div>
            <div className="form-group">
              <label>Ngày bắt đầu</label>
              <input required type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Ngày kết thúc</label>
              <input required type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tổng buổi</label>
              <input required type="number" min={1} value={form.total_sessions} onChange={e => setForm({ ...form, total_sessions: Number(e.target.value) })} />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Tạo gói học</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Danh sách Gói học</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>Học sinh</th><th>Gói</th><th>Hết hạn</th><th>Đã dùng / Tổng</th><th>Còn lại</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {subs.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: "center", color: "#94a3b8" }}>Chưa có dữ liệu</td></tr>
            )}
            {subs.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{getStudentName(s.student_id)}</td>
                <td>{s.package_name}</td>
                <td>{s.end_date}</td>
                <td>{s.used_sessions} / {s.total_sessions}</td>
                <td>{s.remaining_sessions}</td>
                <td>{statusBadge(s)}</td>
                <td>
                  <button className="btn btn-primary" style={{ fontSize: "0.82rem", padding: "5px 12px" }} onClick={() => handleUse(s.id)}>
                    Dùng buổi
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
