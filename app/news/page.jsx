"use client";

import { useState } from "react";
import { Bookmark, CalendarDays, Newspaper } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Tabs from "../components/Tabs";
import { Badge, toneOf } from "../components/Alert";
import PageHead from "../page-head";
import { useToast } from "../components/Toast";

const CATS = { all: ["ทั้งหมด", "#18181b"], news: ["ข่าวองค์กร", "#1d4ed8"], event: ["กิจกรรม", "#7c3aed"], health: ["สุขภาพ", "#16a34a"], award: ["รางวัล", "#f59e0b"] };
const NEWS = [
  { id: 1, cat: "award", title: "โรงพยาบาลได้รับการรับรองคุณภาพ HA ต่อเนื่องเป็นปีที่ 5", body: "ขอแสดงความยินดีกับบุคลากรทุกท่านที่ร่วมกันพัฒนาคุณภาพการบริการอย่างต่อเนื่อง", date: "9 ธ.ค. 2569", g: "linear-gradient(135deg,#1d4ed8,#60a5fa)" },
  { id: 2, cat: "event", title: "เชิญร่วมงานวันพยาบาลแห่งชาติ", body: "กิจกรรมเชิดชูเกียรติพยาบาลดีเด่นและการแสดงจากบุคลากร", date: "7 ธ.ค. 2569", g: "linear-gradient(135deg,#7c3aed,#c4b5fd)" },
  { id: 3, cat: "health", title: "5 วิธีดูแลสุขภาพช่วงอากาศเปลี่ยน", body: "พักผ่อนให้เพียงพอ ดื่มน้ำ ล้างมือบ่อย ๆ และฉีดวัคซีนไข้หวัดใหญ่", date: "5 ธ.ค. 2569", g: "linear-gradient(135deg,#16a34a,#86efac)" },
  { id: 4, cat: "news", title: "เปิดให้บริการคลินิกนอกเวลาเพิ่มวันเสาร์", body: "เริ่ม 1 ม.ค. 2570 เวลา 08:00–16:00 น. ที่อาคารผู้ป่วยนอก ชั้น 2", date: "3 ธ.ค. 2569", g: "linear-gradient(135deg,#0f172a,#475569)" },
  { id: 5, cat: "event", title: "รับสมัครอาสาสมัครโครงการตรวจสุขภาพชุมชน", body: "ร่วมเป็นส่วนหนึ่งในการออกหน่วยตรวจสุขภาพเคลื่อนที่ 4 ชุมชน", date: "1 ธ.ค. 2569", g: "linear-gradient(135deg,#e11d48,#fda4af)" },
];

export default function News() {
  const [cat, setCat] = useState("all");
  const [saved, setSaved] = useState([]);
  const shown = NEWS.filter(n => cat === "all" || n.cat === cat);
  const [hero, ...rest] = shown;
  const toast = useToast();
  const save = id => { const on = saved.includes(id); setSaved(s => on ? s.filter(x => x !== id) : [...s, id]); toast(on ? "นำออกจากรายการที่บันทึกแล้ว" : "บันทึกข่าวแล้ว"); };
  const Save = ({ id, light }) => (
    <button className={u.icon} aria-label="บันทึกข่าว" aria-pressed={saved.includes(id)} onClick={() => save(id)} style={{ color: light ? "#fff" : undefined }}>
      <Bookmark size={18} fill={saved.includes(id) ? "currentColor" : "none"} /></button>
  );

  return (
    <main className={base.main}>
      <PageHead icon={Newspaper} title="ข่าวสาร" desc={saved.length ? `บันทึกไว้ ${saved.length} ข่าว` : undefined} />
      <div style={{ marginBottom: 20 }}><Tabs variant="segment" label="หมวดข่าว" value={cat} onChange={setCat} items={Object.entries(CATS).map(([k, [l]]) => ({ id: k, label: l }))} /></div>
      {hero ? (<>
        <article style={{ background: hero.g, color: "#fff", borderRadius: 22, padding: "clamp(24px,5vw,48px)", marginBottom: 22, minHeight: 260, display: "grid", alignContent: "end", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><Badge style={{ background: "#ffffff30", color: "#fff" }}>{CATS[hero.cat][0]}</Badge><Save id={hero.id} light /></div>
          <h2 style={{ fontSize: "clamp(1.3rem,3vw,2rem)", fontWeight: 600, maxWidth: 680, lineHeight: 1.35 }}>{hero.title}</h2>
          <p style={{ opacity: .9, maxWidth: 600 }}>{hero.body}</p>
          <span className={u.small} style={{ display: "flex", alignItems: "center", gap: 6, opacity: .85 }}><CalendarDays size={14} />{hero.date}</span>
        </article>
        <div className={u.grid3}>
          {rest.map(n => (
            <article key={n.id} className={u.card} style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ height: 140, background: n.g }} />
              <div style={{ padding: 20, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Badge tone={toneOf(CATS[n.cat][1])}>{CATS[n.cat][0]}</Badge><Save id={n.id} /></div>
                <h3 style={{ fontWeight: 600, fontSize: "1rem" }}>{n.title}</h3>
                <p className={u.muted} style={{ fontSize: ".875rem" }}>{n.body}</p>
                <span className={`${u.small} ${u.muted}`}>{n.date}</span>
              </div>
            </article>
          ))}
        </div>
      </>) : <p className={u.empty}>ไม่มีข่าวในหมวดนี้</p>}
    </main>
  );
}
