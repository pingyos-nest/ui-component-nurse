"use client";

import { useEffect, useState } from "react";
import { FileText, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";

const KEY = "dashboard-notes";
const SEED = [
  { id: 1, title: "สรุปประชุมทีม 9 ธ.ค.", body: "- เริ่มใช้แบบฟอร์มคัดกรองใหม่สัปดาห์หน้า\n- ตรวจสอบสต็อกยาฉุกเฉินทุกวันศุกร์\n- อบรม CPR วันที่ 18", pinned: true, color: "#7f5d99", updated: "9 ธ.ค. 2569" },
  { id: 2, title: "รายการที่ต้องสั่งซื้อ", body: "ถุงมือไซส์ M 10 กล่อง\nหน้ากาก N95 5 กล่อง\nแอลกอฮอล์เจล 20 ขวด", pinned: false, color: "#16a34a", updated: "8 ธ.ค. 2569" },
  { id: 3, title: "ไอเดียปรับปรุงห้องรอตรวจ", body: "เพิ่มจอแสดงคิว, มุมเด็ก, ป้ายบอกทางภาษาอังกฤษ", pinned: false, color: "#f59e0b", updated: "5 ธ.ค. 2569" },
];
const COLORS = ["#7f5d99", "#16a34a", "#f59e0b", "#e11d48", "#7c3aed"];
const today = () => { const d = new Date(); return `${d.getDate()} ${["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."][d.getMonth()]} ${d.getFullYear() + 543}`; };

export default function Notes() {
  const [notes, setNotes] = useState(SEED);
  const [sel, setSel] = useState(1);
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s) && s.length) { setNotes(s); setSel(s[0].id); } } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch {} }, [notes, ready]);

  const list = notes.filter(n => (n.title + n.body).includes(q.trim())).sort((a, b) => b.pinned - a.pinned);
  const note = notes.find(n => n.id === sel);
  const update = patch => setNotes(ns => ns.map(n => n.id === sel ? { ...n, ...patch, updated: today() } : n));
  const add = () => { const n = { id: Date.now(), title: "บันทึกใหม่", body: "", pinned: false, color: COLORS[0], updated: today() }; setNotes(ns => [n, ...ns]); setSel(n.id); };
  const remove = () => { const rest = notes.filter(n => n.id !== sel); setNotes(rest); setSel(rest[0]?.id); };

  return (
    <main className={base.main}>
      <PageHead icon={FileText} title="บันทึก" desc="บันทึกจะถูกเก็บไว้ในเบราว์เซอร์นี้โดยอัตโนมัติ">
        <button className={u.btnDark} onClick={add}><Plus size={16} />บันทึกใหม่</button>
      </PageHead>
      <div className={u.split}>
        <section className={u.pane}>
          <div className={u.paneHead}><label className={u.search} style={{ width: "100%" }}><Search size={16} /><input placeholder="ค้นหาบันทึก" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาบันทึก" /></label></div>
          {list.map(n => (
            <button key={n.id} className={u.listBtn} aria-current={n.id === sel} onClick={() => setSel(n.id)}>
              <span className={u.dot} style={{ "--c": n.color, marginTop: 6 }} />
              <div><strong>{n.title || "ไม่มีชื่อ"}</strong><p>{n.body.split("\n")[0] || "ไม่มีเนื้อหา"}</p><p>{n.updated}</p></div>
              {n.pinned && <Pin size={14} color="var(--muted)" />}
            </button>
          ))}
          {!list.length && <p className={u.empty}>ไม่พบบันทึก</p>}
        </section>

        <section className={u.card} style={{ minHeight: 480, display: "grid", gridTemplateRows: "auto auto 1fr", gap: 14 }}>
          {note ? (<>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {COLORS.map(c => (
                <button key={c} aria-label={`สี ${c}`} aria-pressed={note.color === c} onClick={() => update({ color: c })}
                  style={{ width: 22, height: 22, borderRadius: "50%", background: c, border: note.color === c ? "3px solid var(--surface)" : 0, boxShadow: note.color === c ? `0 0 0 2px ${c}` : "none", cursor: "pointer" }} />
              ))}
              <span className={`${u.small} ${u.muted}`} style={{ marginInlineStart: "auto" }}>แก้ไขล่าสุด {note.updated}</span>
              <button className={u.icon} aria-label={note.pinned ? "เลิกปักหมุด" : "ปักหมุด"} onClick={() => update({ pinned: !note.pinned })}>{note.pinned ? <PinOff size={16} /> : <Pin size={16} />}</button>
              <button className={u.icon} aria-label="ลบบันทึก" onClick={remove}><Trash2 size={16} /></button>
            </div>
            <input value={note.title} onChange={e => update({ title: e.target.value })} aria-label="หัวข้อ" placeholder="หัวข้อ"
              style={{ font: "inherit", fontSize: "1.4rem", fontWeight: 600, border: 0, outline: 0, padding: 0 }} />
            <textarea value={note.body} onChange={e => update({ body: e.target.value })} aria-label="เนื้อหา" placeholder="เริ่มพิมพ์..."
              style={{ font: "inherit", lineHeight: 1.8, border: 0, outline: 0, resize: "none", padding: 0, color: "var(--text-2)" }} />
          </>) : <div className={u.empty}>เลือกหรือสร้างบันทึกใหม่</div>}
        </section>
      </div>
    </main>
  );
}
