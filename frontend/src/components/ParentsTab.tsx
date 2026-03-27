"use client";

import { useEffect, useState } from "react";
import { api, Parent } from "@/lib/api";

export default function ParentsTab() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = () => api.parents.list().then(setParents).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.parents.create(form);
      setMsg({ type: "success", text: "Tạo phụ huynh thành công!" });
      setForm({ name: "", phone: "", email: "" });
      load();
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <>
      <div className="card">
        <h2>Thêm Phụ huynh</h2>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Họ tên</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn A" />
            </div>
            <div className="form-group">
              <label>Số điện thoại</label>
              <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="0901234567" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Thêm phụ huynh</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Danh sách Phụ huynh</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>Họ tên</th><th>Điện thoại</th><th>Email</th></tr>
          </thead>
          <tbody>
            {parents.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: "center", color: "#94a3b8" }}>Chưa có dữ liệu</td></tr>
            )}
            {parents.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.name}</td><td>{p.phone}</td><td>{p.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
