"use client";

import { useState } from "react";
import ParentsTab from "@/components/ParentsTab";
import StudentsTab from "@/components/StudentsTab";
import ClassesTab from "@/components/ClassesTab";
import RegisterTab from "@/components/RegisterTab";
import SubscriptionsTab from "@/components/SubscriptionsTab";

const TABS = [
  { key: "parents", label: "Phụ huynh" },
  { key: "students", label: "Học sinh" },
  { key: "classes", label: "Lịch học" },
  { key: "register", label: "Đăng ký lớp" },
  { key: "subscriptions", label: "Gói học" },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("parents");

  return (
    <>
      <header>
        <h1>🎓 TeenUp Mini LMS</h1>
      </header>
      <div className="container">
        <nav className="tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`tab-btn${activeTab === t.key ? " active" : ""}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {activeTab === "parents" && <ParentsTab />}
        {activeTab === "students" && <StudentsTab />}
        {activeTab === "classes" && <ClassesTab />}
        {activeTab === "register" && <RegisterTab />}
        {activeTab === "subscriptions" && <SubscriptionsTab />}
      </div>
    </>
  );
}
