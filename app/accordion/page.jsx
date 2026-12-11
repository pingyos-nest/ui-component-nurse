"use client";

import { useState } from "react";
import { Activity, CalendarClock, FlaskConical, ListCollapse, Pill, ShieldCheck, Stethoscope, Syringe } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Accordion from "../components/Accordion";
import { Badge } from "../components/Alert";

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

const FAQ = [
  { id: "q1", title: "ต้องเตรียมเอกสารอะไรบ้างในการมาตรวจครั้งแรก", content: "บัตรประชาชนตัวจริง บัตรสิทธิการรักษา (ถ้ามี) และใบส่งตัวกรณีมาจากโรงพยาบาลอื่น" },
  { id: "q2", title: "เลื่อนหรือยกเลิกนัดหมายได้อย่างไร", content: "เลื่อนได้ที่เมนูปฏิทิน หรือโทร 02-123-4567 ก่อนวันนัดอย่างน้อย 1 วันทำการ" },
  { id: "q3", title: "ต้องงดน้ำงดอาหารก่อนเจาะเลือดหรือไม่", content: "กรณีตรวจน้ำตาลและไขมัน ควรงดอาหาร 8–12 ชั่วโมง ดื่มน้ำเปล่าได้" },
  { id: "q4", title: "รับยาต่อเนื่องโดยไม่พบแพทย์ได้หรือไม่", content: "ได้ เฉพาะผู้ป่วยโรคเรื้อรังที่อาการคงที่และแพทย์อนุมัติ ติดต่อห้องยาชั้น 1" },
];

export default function AccordionPage() {
  const [open, setOpen] = useState(["vitals"]);
  const record = [
    { id: "vitals", title: "สัญญาณชีพ", description: "บันทึกล่าสุด 09:30 น.", icon: Activity, content: <div><Row k="ความดัน" v="138/86 mmHg" /><Row k="ชีพจร" v="82 ครั้ง/นาที" /><Row k="อุณหภูมิ" v="37.2 °C" /></div> },
    { id: "meds", title: "ยาที่ใช้อยู่", description: "3 รายการ", icon: Pill, badge: 3, content: <div><Row k="Amlodipine 5 mg" v="1×1 เช้า" /><Row k="Metformin 500 mg" v="1×2 หลังอาหาร" /><Row k="Atorvastatin 20 mg" v="1×1 ก่อนนอน" /></div> },
    { id: "lab", title: "ผลแล็บ", description: "มีค่าผิดปกติ 1 รายการ", icon: FlaskConical, badge: <Badge tone="red" size="sm">ผิดปกติ</Badge>, content: <div><Row k="FBS" v="126 mg/dL" /><Row k="HbA1c" v={<span style={{ color: "#e11d48" }}>7.1 %</span>} /></div> },
    { id: "vaccine", title: "ประวัติวัคซีน", description: "ยังไม่มีข้อมูล", icon: Syringe, disabled: true, content: null },
  ];

  return (
    <main className={base.main}>
      <PageHead icon={ListCollapse} title="Accordion" desc="พับ/ขยายเนื้อหาเป็นส่วน ๆ • ใช้ลูกศรขึ้น/ลงเลื่อนระหว่างหัวข้อ • มีอนิเมชันความสูง" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="Separated (ค่าเริ่มต้น)" desc="เปิดได้ทีละหัวข้อ • กดซ้ำเพื่อปิด"
          code={`<Accordion items={faq} defaultValue="q1" />`}>
          <Accordion items={FAQ} defaultValue="q1" />
        </Demo>

        <Demo title="Bordered + เปิดหลายหัวข้อ" desc="type=&quot;multiple&quot; • ไอคอน คำอธิบาย ตัวเลข • หัวข้อที่ปิดใช้งาน"
          code={`<Accordion variant="bordered" type="multiple" value={open} onChange={setOpen}\n  items={[{ id, title, description, icon, badge, disabled, content }]} />`}>
          <Accordion variant="bordered" type="multiple" value={open} onChange={setOpen} items={record} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className={`${u.btn} ${u.btnSm}`} onClick={() => setOpen(record.filter(r => !r.disabled).map(r => r.id))}>ขยายทั้งหมด</button>
            <button className={`${u.btn} ${u.btnSm}`} onClick={() => setOpen([])}>ย่อทั้งหมด</button>
            <span className={`${u.small} ${u.muted}`} style={{ alignSelf: "center" }}>เปิดอยู่: {open.join(", ") || "—"}</span>
          </div>
        </Demo>

        <Demo title="Flush" desc="ไม่มีกรอบ เหมาะกับวางในการ์ดหรือแถบด้านข้าง"
          code={`<Accordion variant="flush" items={…} />`}>
          <Accordion variant="flush" items={[
            { id: "a", title: "ขั้นตอนก่อนผ่าตัด", content: "งดน้ำงดอาหารหลังเที่ยงคืน ถอดเครื่องประดับ และลงนามใบยินยอม" },
            { id: "b", title: "การดูแลหลังผ่าตัด", content: "ลุกเดินโดยเร็ว สังเกตอาการปวด บวม แดง และมีไข้" },
            { id: "c", title: "การนัดติดตาม", content: "นัดตัดไหมภายใน 7–10 วัน ที่ห้องตรวจศัลยกรรม" },
          ]} />
        </Demo>

        <Demo title="ต้องเปิดไว้อย่างน้อย 1 หัวข้อ" desc="collapsible={false} — กดหัวข้อที่เปิดอยู่จะไม่ปิด"
          code={`<Accordion collapsible={false} defaultValue="opd" items={…} />`}>
          <Accordion collapsible={false} defaultValue="opd" items={[
            { id: "opd", title: "ผู้ป่วยนอก", icon: Stethoscope, content: "จันทร์–ศุกร์ 08:00–16:00 น. • เสาร์ 08:00–12:00 น." },
            { id: "appt", title: "นัดหมายล่วงหน้า", icon: CalendarClock, content: "จองได้ล่วงหน้าสูงสุด 60 วัน ผ่านระบบหรือโทรศัพท์" },
            { id: "pdpa", title: "การคุ้มครองข้อมูล", icon: ShieldCheck, content: "ข้อมูลสุขภาพถูกเก็บตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล และใช้เพื่อการรักษาเท่านั้น" },
          ]} />
        </Demo>
      </div>
    </main>
  );
}
