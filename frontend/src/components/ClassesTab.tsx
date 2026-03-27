"use client";

import { useEffect, useState } from "react";
import { api, Class } from "@/lib/api";

const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

export default function ClassesTab() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [form, setForm] = useState({
    name: "", subject: "", day_of_week: 0, time_slot: "08:00-09:30",
    teacher_name: "", max_students: 20,
  });
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = () => api.classes.list().then(setClasses).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.classes.create({ ...form, day_of_week: Number(form.day_of_week), max_students: Number(form.max_students) });
      setMsg({ type: "success", text: "Tạo lớp học thành công!" });
      setForm({ name: "", subject: "", day_of_week: 0, time_slot: "08:00-09:30", teacher_name: "", max_students: 20 });
      load();
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : String(err) });
    }
  };

  // Group classes by day
  const byDay: Record<number, Class[]> = {};
  for (let i = 0; i < 7; i++) byDay[i] = [];
  classes.forEach(c => byDay[c.day_of_week]?.push(c));

  return (
    <>
      <div className="card">
        <h2>Thêm Lớp học</h2>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Tên lớp</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Toán nâng cao A" />
            </div>
            <div className="form-group">
              <label>Môn học</label>
              <input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Mathematics" />
            </div>
            <div className="form-group">
              <label>Ngày trong tuần</label>
              <select value={form.day_of_week} onChange={e => setForm({ ...form, day_of_week: Number(e.target.value) })}>
                {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Khung giờ (HH:MM-HH:MM)</label>
              <input required value={form.time_slot}
                onChange={e => setForm({ ...form, time_slot: e.target.value })}
                placeholder="08:00-09:30"
                pattern="\d{2}:\d{2}-\d{2}:\d{2}" />
            </div>
            <div className="form-group">
              <label>Giáo viên</label>
              <input required value={form.teacher_name} onChange={e => setForm({ ...form, teacher_name: e.target.value })} placeholder="Nguyễn Thị C" />
            </div>
            <div className="form-group">
              <label>Sĩ số tối đa</label>
              <input required type="number" min={1} value={form.max_students} onChange={e => setForm({ ...form, max_students: Number(e.target.value) })} />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Thêm lớp</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Lịch học theo tuần</h2>
        <div className="schedule-grid">
          {DAYS.map((dayName, dow) => (
            <div key={dow} className="day-col">
              <h4>{dayName}</h4>
              {byDay[dow].length === 0 && (
                <p style={{ fontSize: "0.78rem", color: "#94a3b8", padding: "6px", textAlign: "center" }}>Trống</p>
              )}
              {byDay[dow].map(c => (
                <div key={c.id} className="class-card">
                  <div className="class-name">{c.name}</div>
                  <div className="class-meta">{c.time_slot}</div>
                  <div className="class-meta">{c.teacher_name}</div>
                  <div className="class-meta">Max: {c.max_students}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
