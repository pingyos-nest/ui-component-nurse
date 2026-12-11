"use client";

import { useRef, useState } from "react";
import { Cloud, Download, FileImage, FileSpreadsheet, FileText, Folder, LayoutGrid, List, Search, Trash2, Upload } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Tabs from "../components/Tabs";
import PageHead from "../page-head";

const TYPES = {
  pdf: { icon: FileText, c: "#e11d48", label: "PDF" },
  img: { icon: FileImage, c: "#7c3aed", label: "รูปภาพ" },
  xls: { icon: FileSpreadsheet, c: "#16a34a", label: "Spreadsheet" },
  doc: { icon: FileText, c: "#7f5d99", label: "เอกสาร" },
};
const FOLDERS = [
  { name: "เอกสารผู้ป่วย", count: 128, size: "2.4 GB", c: "#7f5d99" },
  { name: "รายงานประจำเดือน", count: 36, size: "540 MB", c: "#16a34a" },
  { name: "แบบฟอร์ม", count: 24, size: "88 MB", c: "#f59e0b" },
  { name: "รูปภาพกิจกรรม", count: 312, size: "4.1 GB", c: "#7c3aed" },
];
const INIT = [
  { id: 1, name: "แบบฟอร์มคัดกรอง-v3.pdf", type: "pdf", size: "1.2 MB", by: "วรรณา", date: "9 ธ.ค. 2569" },
  { id: 2, name: "ตารางเวร-มกราคม.xlsx", type: "xls", size: "340 KB", by: "สมชาย", date: "8 ธ.ค. 2569" },
  { id: 3, name: "ภาพอบรม-CPR.jpg", type: "img", size: "4.8 MB", by: "ประเสริฐ", date: "6 ธ.ค. 2569" },
  { id: 4, name: "รายงานความพึงพอใจ-Q3.docx", type: "doc", size: "860 KB", by: "กมลชนก", date: "2 ธ.ค. 2569" },
  { id: 5, name: "สถิติผู้ป่วย-พฤศจิกายน.xlsx", type: "xls", size: "1.9 MB", by: "สมชาย", date: "1 ธ.ค. 2569" },
];
const typeOf = n => /\.(png|jpe?g|gif|webp)$/i.test(n) ? "img" : /\.(xlsx?|csv)$/i.test(n) ? "xls" : /\.pdf$/i.test(n) ? "pdf" : "doc";
const fmt = b => b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;

export default function Files() {
  const [files, setFiles] = useState(INIT);
  const [view, setView] = useState("list");
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const input = useRef(null);
  const shown = files.filter(f => (type === "all" || f.type === type) && f.name.toLowerCase().includes(q.trim().toLowerCase()));

  function upload(list) {
    const added = [...list].map((f, i) => ({ id: Date.now() + i, name: f.name, type: typeOf(f.name), size: fmt(f.size), by: "คุณ", date: "วันนี้" }));
    setFiles(fs => [...added, ...fs]);
  }

  return (
    <main className={base.main}>
      <PageHead icon={Cloud} title="ไฟล์">
        <input ref={input} type="file" multiple hidden onChange={e => { upload(e.target.files); e.target.value = ""; }} />
        <button className={u.btnDark} onClick={() => input.current.click()}><Upload size={16} />อัปโหลด</button>
      </PageHead>

      <div className={u.grid4} style={{ marginBottom: 22 }}>
        {FOLDERS.map(f => (
          <button key={f.name} className={u.card} style={{ textAlign: "start", cursor: "pointer", font: "inherit", color: "inherit", padding: 20 }}>
            <span className={u.avatar} style={{ "--bg": `color-mix(in srgb,${f.c} 12%,white)`, "--fg": f.c, borderRadius: 12, marginBottom: 14 }}><Folder size={18} /></span>
            <strong style={{ display: "block", fontWeight: 600 }}>{f.name}</strong>
            <span className={`${u.small} ${u.muted}`}>{f.count} ไฟล์ · {f.size}</span>
          </button>
        ))}
      </div>

      <div className={u.split} style={{ gridTemplateColumns: "minmax(0,1fr) 300px" }}>
        <section className={u.card}
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files); }}>
          <div className={u.toolbar}>
            <label className={u.search}><Search size={16} /><input placeholder="ค้นหาไฟล์" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาไฟล์" /></label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Tabs variant="segment" label="ประเภทไฟล์" value={type} onChange={setType} items={[["all", "ทั้งหมด"], ...Object.entries(TYPES).map(([k, t]) => [k, t.label])].map(([id, label]) => ({ id, label, badge: id === "all" ? files.length : files.filter(f => f.type === id).length }))} />
              <Tabs variant="segment" label="มุมมอง" value={view} onChange={setView} items={[{ id: "list", label: "มุมมองรายการ", icon: List, iconOnly: true }, { id: "grid", label: "มุมมองตาราง", icon: LayoutGrid, iconOnly: true }]} />
            </div>
          </div>

          {view === "list" ? (
            <div className={u.scroll}><table className={u.table}>
              <thead><tr><th>ชื่อไฟล์</th><th>ขนาด</th><th>อัปโหลดโดย</th><th>วันที่</th><th /></tr></thead>
              <tbody>{shown.map(f => { const T = TYPES[f.type]; return (
                <tr key={f.id}>
                  <td><span className={u.person}><span className={u.avatar} style={{ "--bg": `color-mix(in srgb,${T.c} 12%,white)`, "--fg": T.c, borderRadius: 10 }}><T.icon size={16} /></span><strong>{f.name}</strong></span></td>
                  <td>{f.size}</td><td>{f.by}</td><td>{f.date}</td>
                  <td style={{ whiteSpace: "nowrap" }}><button className={u.icon} aria-label={`ดาวน์โหลด ${f.name}`}><Download size={16} /></button>
                    <button className={u.icon} aria-label={`ลบ ${f.name}`} onClick={() => setFiles(fs => fs.filter(x => x.id !== f.id))}><Trash2 size={16} /></button></td>
                </tr>); })}</tbody>
            </table></div>
          ) : (
            <div className={u.grid3}>{shown.map(f => { const T = TYPES[f.type]; return (
              <div key={f.id} style={{ border: "1px solid var(--line)", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ display: "grid", placeItems: "center", height: 110, background: `color-mix(in srgb,${T.c} 8%,white)`, color: T.c }}><T.icon size={36} /></div>
                <div style={{ padding: 12 }}><strong style={{ display: "block", fontSize: ".85rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</strong><span className={`${u.small} ${u.muted}`}>{f.size} · {f.date}</span></div>
              </div>); })}</div>
          )}
          {!shown.length && <p className={u.empty}>ไม่พบไฟล์</p>}
          <p className={`${u.small} ${u.muted}`} style={{ textAlign: "center", marginTop: 16, padding: 14, border: "1.5px dashed var(--line)", borderRadius: 14 }}>ลากไฟล์มาวางที่นี่เพื่ออัปโหลด</p>
        </section>

        <aside className={u.card}>
          <div className={u.cardTitle}><h2>พื้นที่จัดเก็บ</h2></div>
          <p style={{ fontSize: "1.75rem", fontWeight: 600 }}>7.1 GB <span className={`${u.small} ${u.muted}`}>/ 20 GB</span></p>
          <div style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", margin: "14px 0 18px", background: "var(--line-soft)" }}>
            {FOLDERS.map(f => <span key={f.name} style={{ width: `${parseFloat(f.size) * (f.size.includes("GB") ? 1000 : 1) / 200}%`, background: f.c }} />)}
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {FOLDERS.map(f => <li key={f.name} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: ".875rem" }}><span className={u.dot} style={{ "--c": f.c }} />{f.name}<b style={{ marginInlineStart: "auto", fontWeight: 600 }}>{f.size}</b></li>)}
          </ul>
        </aside>
      </div>
    </main>
  );
}
