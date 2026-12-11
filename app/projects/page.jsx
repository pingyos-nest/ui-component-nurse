"use client";

import { useState } from "react";
import { CalendarDays, Ellipsis, LayoutGrid, List, MessageSquare, Plus, Search } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Tabs from "../components/Tabs";
import Select from "../components/Select";
import { Badge, toneOf } from "../components/Alert";
import { ProgressBar } from "../components/Progress";
import PageHead from "../page-head";

const COLS = [
  { id: "todo", label: "ต้องทำ", c: "var(--muted)" },
  { id: "doing", label: "กำลังดำเนินการ", c: "#7f5d99" },
  { id: "done", label: "เสร็จแล้ว", c: "#16a34a" },
];
const PRIORITY = { high: ["สูง", "#e11d48"], mid: ["กลาง", "#f59e0b"], low: ["ต่ำ", "#16a34a"] };
const TEAM = [["สม", "#ebe3f2", "#7f5d99"], ["วร", "#fce7f3", "#be185d"], ["ปร", "#dcfce7", "#15803d"], ["กม", "#ede9fe", "#6d28d9"]];

const INIT = [
  { id: 1, col: "todo", title: "ปรับปรุงแบบฟอร์มคัดกรองผู้ป่วย", tag: "เอกสาร", pr: "mid", due: "15 ธ.ค.", progress: 0, team: [0, 1], comments: 3 },
  { id: 2, col: "todo", title: "จัดอบรมการใช้ระบบนัดหมายใหม่", tag: "อบรม", pr: "low", due: "22 ธ.ค.", progress: 0, team: [2], comments: 1 },
  { id: 3, col: "doing", title: "ระบบแจ้งเตือนนัดหมายทาง SMS", tag: "ระบบ", pr: "high", due: "12 ธ.ค.", progress: 65, team: [0, 2, 3], comments: 8 },
  { id: 4, col: "doing", title: "สำรวจความพึงพอใจผู้รับบริการ Q4", tag: "วิจัย", pr: "mid", due: "18 ธ.ค.", progress: 40, team: [1, 3], comments: 2 },
  { id: 5, col: "doing", title: "จัดตารางเวรพยาบาลเดือนมกราคม", tag: "บริหาร", pr: "high", due: "20 ธ.ค.", progress: 20, team: [1], comments: 5 },
  { id: 6, col: "done", title: "ติดตั้งจอแสดงคิวหน้าห้องตรวจ", tag: "ระบบ", pr: "low", due: "1 ธ.ค.", progress: 100, team: [2, 3], comments: 4 },
];

function TaskCard({ t, onMove }) {
  const [pl, pc] = PRIORITY[t.pr];
  return (
    <article className={u.card} style={{ padding: 18 }} draggable onDragStart={e => e.dataTransfer.setData("id", t.id)}>
      <div style={{ display: "flex", gap: 6, justifyContent: "space-between", marginBottom: 10 }}>
        <Badge>{t.tag}</Badge>
        <Badge tone={toneOf(pc)}>{pl}</Badge>
      </div>
      <h3 style={{ fontSize: ".95rem", fontWeight: 600, marginBottom: 12 }}>{t.title}</h3>
      {t.col !== "todo" && (
        <div style={{ marginBottom: 14 }}>
          <div className={u.small} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span className={u.muted}>ความคืบหน้า</span><b>{t.progress}%</b></div>
          <ProgressBar size="sm" value={t.progress} tone={t.progress === 100 ? "green" : "blue"} />
        </div>
      )}
      <footer style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span className={u.stack}>{t.team.map(i => <span key={i} className={`${u.avatar} ${u.avatarSm}`} style={{ "--bg": TEAM[i][1], "--fg": TEAM[i][2] }}>{TEAM[i][0]}</span>)}</span>
        <span className={`${u.small} ${u.muted}`} style={{ display: "flex", alignItems: "center", gap: 4, marginInlineStart: "auto" }}><MessageSquare size={14} />{t.comments}</span>
        <span className={`${u.small} ${u.muted}`} style={{ display: "flex", alignItems: "center", gap: 4 }}><CalendarDays size={14} />{t.due}</span>
      </footer>
      <div style={{ marginTop: 12 }} draggable={false} onDragStart={e => e.preventDefault()}>
        <Select size="sm" value={t.col} onChange={c => onMove(t.id, c)}
          options={COLS.map(c => ({ value: c.id, label: `ย้ายไป: ${c.label}`, icon: <span className={u.dot} style={{ "--c": c.c }} /> }))} />
      </div>
    </article>
  );
}

export default function Projects() {
  const [tasks, setTasks] = useState(INIT);
  const [view, setView] = useState("board");
  const [q, setQ] = useState("");
  const shown = tasks.filter(t => t.title.includes(q.trim()));
  const move = (id, col) => setTasks(ts => ts.map(t => t.id === +id ? { ...t, col, progress: col === "done" ? 100 : col === "todo" ? 0 : t.progress || 10 } : t));
  const add = col => {
    const title = prompt("ชื่องานใหม่");
    if (title?.trim()) setTasks(ts => [...ts, { id: Date.now(), col, title: title.trim(), tag: "ทั่วไป", pr: "mid", due: "—", progress: 0, team: [0], comments: 0 }]);
  };

  return (
    <main className={base.main}>
      <PageHead icon={LayoutGrid} title="โครงการ" desc="ลากการ์ดเพื่อย้ายสถานะงาน หรือเลือกจากเมนูในการ์ด">
        <button className={u.btnDark} onClick={() => add("todo")}><Plus size={16} />งานใหม่</button>
      </PageHead>
      <div className={u.toolbar}>
        <label className={u.search}><Search size={16} /><input placeholder="ค้นหางาน" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหางาน" /></label>
        <Tabs variant="segment" label="มุมมอง" value={view} onChange={setView} items={[{ id: "board", label: "บอร์ด", icon: LayoutGrid }, { id: "list", label: "รายการ", icon: List }]} />
      </div>

      {view === "board" ? (
        <div className={u.grid3} style={{ alignItems: "start" }}>
          {COLS.map(c => {
            const list = shown.filter(t => t.col === c.id);
            return (
              <section key={c.id} onDragOver={e => e.preventDefault()} onDrop={e => move(e.dataTransfer.getData("id"), c.id)}
                style={{ background: "var(--surface-muted)", borderRadius: 22, padding: 12, display: "grid", gap: 12, minHeight: 200 }}>
                <header style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 6px" }}>
                  <span className={u.dot} style={{ "--c": c.c }} /><h2 style={{ fontSize: ".95rem", fontWeight: 600 }}>{c.label}</h2>
                  <Badge variant="outline" size="sm">{list.length}</Badge>
                  <button className={u.icon} style={{ marginInlineStart: "auto" }} aria-label={`เพิ่มงานใน ${c.label}`} onClick={() => add(c.id)}><Plus size={16} /></button>
                </header>
                {list.map(t => <TaskCard key={t.id} t={t} onMove={move} />)}
              </section>
            );
          })}
        </div>
      ) : (
        <div className={u.card}><div className={u.scroll}>
          <table className={u.table}>
            <thead><tr><th>งาน</th><th>สถานะ</th><th>ความสำคัญ</th><th>ความคืบหน้า</th><th>กำหนดส่ง</th><th /></tr></thead>
            <tbody>{shown.map(t => {
              const c = COLS.find(x => x.id === t.col), [pl, pc] = PRIORITY[t.pr];
              return (
                <tr key={t.id}>
                  <td><strong style={{ fontWeight: 600 }}>{t.title}</strong></td>
                  <td><Badge tone={toneOf(c.c)} dot>{c.label}</Badge></td>
                  <td><Badge tone={toneOf(pc)}>{pl}</Badge></td>
                  <td style={{ width: 160 }}><ProgressBar size="sm" value={t.progress} tone={t.progress === 100 ? "green" : "blue"} /></td>
                  <td>{t.due}</td>
                  <td><button className={u.icon} aria-label="ตัวเลือก"><Ellipsis size={16} /></button></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div></div>
      )}
    </main>
  );
}
