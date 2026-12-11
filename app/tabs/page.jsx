"use client";

import { useState } from "react";
import { Activity, CalendarDays, FileText, FlaskConical, Pill, PanelsTopLeft, Stethoscope, User } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Tabs from "../components/Tabs";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 16, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const Row = ({ k, v }) => <div className={u.switchRow}><span className={u.muted}>{k}</span><strong style={{ fontWeight: 600 }}>{v}</strong></div>;

function Counter() {
  const [n, setN] = useState(0);
  return <button className={u.btn} onClick={() => setN(n + 1)}>กดแล้ว {n} ครั้ง (สลับแท็บแล้วค่าไม่หาย)</button>;
}

export default function TabsPage() {
  const [period, setPeriod] = useState("week");
  const stats = { day: [32, 4], week: [214, 18], month: [902, 71] }[period];

  const patient = [
    { id: "overview", label: "ภาพรวม", icon: User, content: <div><Row k="ชื่อ" v="สมชาย ใจดี" /><Row k="HN" v="HN-10231" /><Row k="แพ้ยา" v="Penicillin" /></div> },
    { id: "vitals", label: "สัญญาณชีพ", icon: Activity, content: <div><Row k="ความดัน" v="138/86 mmHg" /><Row k="ชีพจร" v="82 ครั้ง/นาที" /><Row k="อุณหภูมิ" v="37.2 °C" /></div> },
    { id: "meds", label: "ยา", icon: Pill, badge: 3, content: <div><Row k="Amlodipine 5 mg" v="1×1 เช้า" /><Row k="Metformin 500 mg" v="1×2 หลังอาหาร" /><Row k="Atorvastatin 20 mg" v="1×1 ก่อนนอน" /></div> },
    { id: "lab", label: "ผลแล็บ", icon: FlaskConical, content: <div><Row k="FBS" v="126 mg/dL" /><Row k="HbA1c" v="7.1 %" /></div> },
    { id: "docs", label: "เอกสาร", icon: FileText, disabled: true, content: null },
  ];

  return (
    <main className={base.main}>
      <PageHead icon={PanelsTopLeft} title="Tabs" desc="4 รูปแบบ • ใช้ปุ่มลูกศร / Home / End เลื่อนแท็บได้ • แท็บที่ปิดใช้งานจะถูกข้าม" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="Underline + ไอคอน + ตัวเลข + ซิงก์ URL" desc="ลองเลือกแท็บแล้วรีเฟรชหน้า แท็บเดิมยังถูกเลือกอยู่ (?tab=…) • “เอกสาร” ถูกปิดใช้งาน"
          code={`<Tabs urlParam="tab" items={[\n  { id: "meds", label: "ยา", icon: Pill, badge: 3, content: <…/> },\n  { id: "docs", label: "เอกสาร", disabled: true },\n]} />`}>
          <Tabs items={patient} urlParam="tab" label="ข้อมูลผู้ป่วย" />
        </Demo>

        <Demo title="Pills" desc="เหมาะกับตัวกรองหมวดหมู่"
          code={`<Tabs variant="pills" items={…} />`}>
          <Tabs variant="pills" label="แผนก" items={["อายุรกรรม", "ศัลยกรรม", "กุมารเวช", "ทันตกรรม"].map((d, i) => ({
            id: d, label: d, badge: [12, 8, 5, 3][i],
            content: <p className={u.muted}>มีผู้ป่วยรอรับบริการในแผนก{d} {[12, 8, 5, 3][i]} ราย</p>,
          }))} />
        </Demo>

        <Demo title="Segment (ควบคุมจากภายนอก)" desc="ใช้ value + onChange เพื่อให้ส่วนอื่นของหน้าเปลี่ยนตาม"
          code={`const [period, setPeriod] = useState("week");\n<Tabs variant="segment" value={period} onChange={setPeriod} … />`}>
          <Tabs variant="segment" value={period} onChange={setPeriod} label="ช่วงเวลา"
            items={[["day", "วันนี้"], ["week", "สัปดาห์นี้"], ["month", "เดือนนี้"]].map(([id, l]) => ({ id, label: l, content: null }))} />
          <div className={u.grid2}>
            <div><p className={`${u.small} ${u.muted}`}>ผู้รับบริการ</p><p style={{ fontSize: "1.75rem", fontWeight: 600 }}>{stats[0]}</p></div>
            <div><p className={`${u.small} ${u.muted}`}>นัดหมายใหม่</p><p style={{ fontSize: "1.75rem", fontWeight: 600 }}>{stats[1]}</p></div>
          </div>
        </Demo>

        <Demo title="เต็มความกว้าง + เก็บสถานะ" desc="fitted แบ่งความกว้างเท่ากัน • keepMounted ไม่ล้างค่าเมื่อสลับแท็บ"
          code={`<Tabs fitted keepMounted items={…} />`}>
          <Tabs fitted keepMounted label="ตัวอย่าง keepMounted" items={[
            { id: "a", label: "แท็บ A", content: <Counter /> },
            { id: "b", label: "แท็บ B", content: <Counter /> },
          ]} />
        </Demo>

        <Demo title="Vertical" desc="เมนูด้านข้าง บนมือถือจะกลายเป็นแนวนอนเลื่อนได้"
          code={`<Tabs variant="vertical" items={…} />`}>
          <Tabs variant="vertical" label="บริการ" items={[
            { id: "opd", label: "ผู้ป่วยนอก", icon: Stethoscope, content: <p className={u.muted}>เปิดบริการ จันทร์–ศุกร์ 08:00–16:00 น.</p> },
            { id: "appt", label: "นัดหมาย", icon: CalendarDays, badge: 24, content: <p className={u.muted}>มีนัดหมายรอยืนยัน 24 รายการ</p> },
            { id: "pharm", label: "ห้องยา", icon: Pill, content: <p className={u.muted}>เวลารอรับยาเฉลี่ย 18 นาที</p> },
          ]} />
        </Demo>
      </div>
    </main>
  );
}
