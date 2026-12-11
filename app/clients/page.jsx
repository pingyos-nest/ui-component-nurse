"use client";

import { useState } from "react";
import { CalendarPlus, Contact, Droplet, HeartPulse, Phone, Search, Thermometer, Weight } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { Badge, toneOf } from "../components/Alert";
import Tooltip from "../components/Tooltip";
import PageHead, { initials } from "../page-head";

const STATUS = { admit: ["นอนโรงพยาบาล", "#e11d48"], opd: ["ผู้ป่วยนอก", "#7f5d99"], follow: ["นัดติดตาม", "#16a34a"] };
const PATIENTS = [
  { id: "HN-10231", name: "สมชาย ใจดี", age: 54, sex: "ชาย", blood: "O+", phone: "081-234-5678", status: "admit", dept: "อายุรกรรม", allergy: "Penicillin", vitals: { bp: "138/86", hr: 82, temp: 37.2, wt: 72 }, visits: [["9 ธ.ค. 2569", "รับไว้รักษา – ความดันสูง"], ["2 พ.ย. 2569", "ตรวจติดตาม"]] },
  { id: "HN-10232", name: "วรรณา สุขใจ", age: 8, sex: "หญิง", blood: "A+", phone: "089-111-2233", status: "opd", dept: "กุมารเวช", allergy: "-", vitals: { bp: "100/65", hr: 96, temp: 38.1, wt: 25 }, visits: [["9 ธ.ค. 2569", "ไข้ ไอ"]] },
  { id: "HN-10233", name: "ประเสริฐ มั่นคง", age: 67, sex: "ชาย", blood: "B+", phone: "086-555-0101", status: "follow", dept: "ศัลยกรรม", allergy: "Sulfa", vitals: { bp: "126/80", hr: 74, temp: 36.8, wt: 65 }, visits: [["8 ธ.ค. 2569", "ตัดไหม"], ["24 พ.ย. 2569", "ผ่าตัดไส้ติ่ง"]] },
  { id: "HN-10234", name: "กมลชนก ทองดี", age: 31, sex: "หญิง", blood: "AB+", phone: "092-777-8899", status: "follow", dept: "สูติ-นรีเวช", allergy: "-", vitals: { bp: "112/70", hr: 78, temp: 36.6, wt: 61 }, visits: [["8 ธ.ค. 2569", "ฝากครรภ์ 28 สัปดาห์"]] },
  { id: "HN-10235", name: "ธนพล ศรีสวัสดิ์", age: 45, sex: "ชาย", blood: "O-", phone: "084-222-3344", status: "opd", dept: "อายุรกรรม", allergy: "-", vitals: { bp: "130/84", hr: 70, temp: 36.9, wt: 80 }, visits: [["7 ธ.ค. 2569", "ตรวจสุขภาพประจำปี"]] },
];

export default function Clients() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(PATIENTS[0].id);
  const shown = PATIENTS.filter(p => (p.name + p.id).toLowerCase().includes(q.trim().toLowerCase()));
  const p = PATIENTS.find(x => x.id === sel);
  const [sl, sc] = STATUS[p.status];
  const vitals = [[HeartPulse, "ความดัน", p.vitals.bp, "mmHg"], [HeartPulse, "ชีพจร", p.vitals.hr, "ครั้ง/นาที"], [Thermometer, "อุณหภูมิ", p.vitals.temp, "°C"], [Weight, "น้ำหนัก", p.vitals.wt, "กก."]];

  return (
    <main className={base.main}>
      <PageHead icon={Contact} title="ผู้รับบริการ" desc={`ทั้งหมด ${PATIENTS.length} ราย`} />
      <div className={u.split}>
        <section className={u.pane}>
          <div className={u.paneHead}><label className={u.search} style={{ width: "100%" }}><Search size={16} /><input placeholder="ค้นหาชื่อ / HN" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาผู้รับบริการ" /></label></div>
          {shown.map(x => (
            <button key={x.id} className={u.listBtn} aria-current={x.id === sel} onClick={() => setSel(x.id)}>
              <span className={u.avatar} style={{ "--bg": "var(--surface-muted)" }}>{initials(x.name)}</span>
              <div><strong>{x.name}</strong><p>{x.id} · {x.dept}</p></div>
              <Tooltip content={STATUS[x.status][0]} placement="left"><span className={u.dot} style={{ "--c": STATUS[x.status][1], marginTop: 6 }} /></Tooltip><span className="sr-only">{STATUS[x.status][0]}</span>
            </button>
          ))}
          {!shown.length && <p className={u.empty}>ไม่พบผู้รับบริการ</p>}
        </section>

        <div style={{ display: "grid", gap: 18 }}>
          <section className={u.card} style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
            <span className={u.avatar} style={{ width: 64, height: 64, fontSize: "1.1rem", "--bg": "#ebe3f2", "--fg": "#7f5d99" }}>{initials(p.name)}</span>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 600 }}>{p.name}</h2>
              <p className={u.muted} style={{ fontSize: ".875rem" }}>{p.id} · {p.sex} · {p.age} ปี · {p.dept}</p>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                <Badge tone={toneOf(sc)} dot>{sl}</Badge>
                <Badge><Droplet size={12} />กรุ๊ปเลือด {p.blood}</Badge>
                {p.allergy !== "-" && <Badge tone="red">แพ้ยา: {p.allergy}</Badge>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <a className={u.btn} href={`tel:${p.phone}`}><Phone size={16} />{p.phone}</a>
              <a className={u.btnDark} href="/calendar"><CalendarPlus size={16} />นัดหมาย</a>
            </div>
          </section>
          <div className={u.grid4}>
            {vitals.map(([I, l, v, unit]) => (
              <div key={l} className={u.card} style={{ padding: 18 }}>
                <p className={`${u.small} ${u.muted}`} style={{ display: "flex", alignItems: "center", gap: 6 }}><I size={14} />{l}</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{v} <span className={`${u.small} ${u.muted}`}>{unit}</span></p>
              </div>
            ))}
          </div>
          <section className={u.card}>
            <div className={u.cardTitle}><h2>ประวัติการรับบริการ</h2></div>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, borderInlineStart: "2px solid var(--line)", paddingInlineStart: 18, display: "grid", gap: 16 }}>
              {p.visits.map(([d, t]) => (
                <li key={d} style={{ position: "relative" }}>
                  <i style={{ position: "absolute", left: -25, top: 6, width: 12, height: 12, borderRadius: "50%", background: "#7f5d99", border: "3px solid var(--surface)" }} />
                  <strong style={{ fontWeight: 600 }}>{t}</strong><p className={`${u.small} ${u.muted}`}>{d}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
