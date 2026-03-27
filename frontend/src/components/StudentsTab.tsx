"use client";

import { useEffect, useState } from "react";
import { api, Student, Parent } from "@/lib/api";

export default function StudentsTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [form, setForm] = useState({
    name: "", dob: "", gender: "male", current_grade: "", parent_id: 0,
  });
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = () => {
    api.students.list().then(setStudents).catch(console.error);
    api.parents.list().then(setParents).catch(console.error);
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.students.create({ ...form, parent_id: Number(form.parent_id) });
      setMsg({ type: "success", text: "Tạo học sinh thành công!" });
      setForm({ name: "", dob: "", gender: "male", current_grade: "", parent_id: 0 });
      load();
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <>
      <div className="card">
        <h2>Thêm Học sinh</h2>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Họ tên</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn B" />
            </div>
            <div className="form-group">
              <label>Ngày sinh</label>
              <input required type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Giới tính</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div className="form-group">
              <label>Khối lớp</label>
              <input required value={form.current_grade} onChange={e => setForm({ ...form, current_grade: e.target.value })} placeholder="6" />
            </div>
            <div className="form-group">
              <label>Phụ huynh</label>
              <select required value={form.parent_id} onChange={e => setForm({ ...form, parent_id: Number(e.target.value) })}>
                <option value={0} disabled>-- Chọn phụ huynh --</option>
                {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Thêm học sinh</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Danh sách Học sinh</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>Họ tên</th><th>Ngày sinh</th><th>Giới tính</th><th>Khối</th><th>Phụ huynh</th></tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", color: "#94a3b8" }}>Chưa có dữ liệu</td></tr>
            )}
            {students.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td><td>{s.name}</td><td>{s.dob}</td>
                <td>{s.gender}</td><td>{s.current_grade}</td><td>{s.parent?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
