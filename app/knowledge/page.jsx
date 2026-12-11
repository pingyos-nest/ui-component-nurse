"use client";

import { useState } from "react";
import { ArrowLeft, BookOpen, Clock, Eye, House, Search, ThumbsUp } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Tabs from "../components/Tabs";
import { Badge, toneOf } from "../components/Alert";
import Breadcrumb from "../components/Breadcrumb";
import PageHead from "../page-head";

const CATS = { all: ["ทั้งหมด", "#18181b"], care: ["การพยาบาล", "#7f5d99"], safety: ["ความปลอดภัย", "#e11d48"], system: ["การใช้ระบบ", "#7c3aed"], policy: ["นโยบาย", "#16a34a"] };
const ARTICLES = [
  { id: 1, cat: "care", title: "แนวทางการประเมินความเจ็บปวดผู้ป่วย", excerpt: "การใช้ Pain Score 0–10 และการบันทึกผลให้ครบถ้วนทุกเวร", read: 5, views: 1240, likes: 86 },
  { id: 2, cat: "safety", title: "ขั้นตอนการระบุตัวผู้ป่วยก่อนให้ยา", excerpt: "ตรวจสอบอย่างน้อย 2 ตัวบ่งชี้: ชื่อ-นามสกุล และวันเดือนปีเกิด", read: 3, views: 2310, likes: 142 },
  { id: 3, cat: "system", title: "วิธีสร้างนัดหมายในระบบใหม่", excerpt: "เลือกผู้ป่วย เลือกแพทย์ และยืนยันช่วงเวลาที่ว่างได้ในไม่กี่ขั้นตอน", read: 4, views: 980, likes: 54 },
  { id: 4, cat: "safety", title: "การป้องกันการพลัดตกหกล้ม", excerpt: "ประเมินความเสี่ยงด้วย Morse Fall Scale และมาตรการตามระดับความเสี่ยง", read: 6, views: 1530, likes: 97 },
  { id: 5, cat: "policy", title: "นโยบายการรักษาความลับผู้ป่วย", excerpt: "หลักการ PDPA และแนวปฏิบัติในการเปิดเผยข้อมูลสุขภาพ", read: 8, views: 760, likes: 31 },
  { id: 6, cat: "care", title: "การดูแลแผลกดทับระดับ 1–4", excerpt: "การจำแนกระดับแผลและการเลือกวัสดุปิดแผลที่เหมาะสม", read: 7, views: 1120, likes: 73 },
];

export default function Knowledge() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [liked, setLiked] = useState([]);
  const shown = ARTICLES.filter(a => (cat === "all" || a.cat === cat) && (a.title + a.excerpt).includes(q.trim()));
  const art = ARTICLES.find(a => a.id === open);

  if (art) {
    const [cl, cc] = CATS[art.cat];
    return (
      <main className={base.main}>
        <Breadcrumb className={u.crumbBlock} maxItems={5} items={[
          { label: "แดชบอร์ด", href: "/", icon: House },
          { label: "คลังความรู้", icon: BookOpen, onClick: () => { setOpen(null); setCat("all"); } },
          { label: cl, onClick: () => { setOpen(null); setCat(art.cat); } },
          { label: art.title },
        ]} />
        <button className={u.btn} onClick={() => setOpen(null)} style={{ marginBottom: 24 }}><ArrowLeft size={16} />กลับไปคลังความรู้</button>
        <article className={u.card} style={{ maxWidth: 760, padding: 36 }}>
          <Badge tone={toneOf(cc)}>{cl}</Badge>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 600, margin: "14px 0 8px" }}>{art.title}</h1>
          <p className={u.muted} style={{ display: "flex", gap: 16, fontSize: ".85rem", marginBottom: 24 }}><span><Clock size={14} /> อ่าน {art.read} นาที</span><span><Eye size={14} /> {art.views.toLocaleString()} ครั้ง</span></p>
          <p style={{ lineHeight: 1.9, color: "var(--text-2)" }}>{art.excerpt}</p>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, margin: "24px 0 10px" }}>ขั้นตอนปฏิบัติ</h2>
          <ol style={{ lineHeight: 2, color: "var(--text-2)", paddingInlineStart: 20 }}><li>ทบทวนข้อมูลผู้ป่วยและประวัติที่เกี่ยวข้อง</li><li>ปฏิบัติตามแนวทางที่กำหนดและบันทึกผลในระบบ</li><li>รายงานหัวหน้าเวรเมื่อพบความผิดปกติ</li></ol>
          <button className={u.btn} style={{ marginTop: 28 }} aria-pressed={liked.includes(art.id)} onClick={() => setLiked(l => l.includes(art.id) ? l.filter(x => x !== art.id) : [...l, art.id])}>
            <ThumbsUp size={16} fill={liked.includes(art.id) ? "currentColor" : "none"} />เป็นประโยชน์ ({art.likes + (liked.includes(art.id) ? 1 : 0)})
          </button>
        </article>
      </main>
    );
  }

  return (
    <main className={base.main}>
      <PageHead icon={BookOpen} title="คลังความรู้" desc="แนวปฏิบัติ คู่มือ และนโยบายสำหรับบุคลากร" />
      <div className={u.card} style={{ background: "linear-gradient(120deg,#f5f1f8,var(--surface) 60%)", marginBottom: 22, padding: 32 }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: 14 }}>ค้นหาความรู้ที่คุณต้องการ</h2>
        <label className={u.search} style={{ width: "min(520px,100%)", height: 48 }}><Search size={18} /><input placeholder="เช่น การให้ยา, แผลกดทับ, นัดหมาย" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาบทความ" /></label>
      </div>
      <div style={{ marginBottom: 18 }}><Tabs variant="segment" label="หมวดหมู่" value={cat} onChange={setCat} items={Object.entries(CATS).map(([k, [l]]) => ({ id: k, label: l, badge: k === "all" ? ARTICLES.length : ARTICLES.filter(a => a.cat === k).length }))} /></div>
      <div className={u.grid3}>
        {shown.map(a => { const [cl, cc] = CATS[a.cat]; return (
          <button key={a.id} className={u.card} onClick={() => setOpen(a.id)} style={{ textAlign: "start", font: "inherit", color: "inherit", cursor: "pointer", display: "grid", gap: 10, alignContent: "start" }}>
            <Badge tone={toneOf(cc)} className={u.selfStart}>{cl}</Badge>
            <strong style={{ fontWeight: 600, fontSize: "1rem" }}>{a.title}</strong>
            <span className={u.muted} style={{ fontSize: ".875rem" }}>{a.excerpt}</span>
            <span className={`${u.small} ${u.muted}`} style={{ display: "flex", gap: 14, marginTop: 6 }}><span>อ่าน {a.read} นาที</span><span>{a.views.toLocaleString()} ครั้ง</span><span>👍 {a.likes}</span></span>
          </button>); })}
      </div>
      {!shown.length && <p className={u.empty}>ไม่พบบทความ</p>}
    </main>
  );
}
