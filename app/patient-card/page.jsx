"use client";

import { useMemo, useState } from "react";
import { IdCard } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import PatientCard, { AllergyBanner, RISK_LEVELS } from "../components/PatientCard";
import { useToast } from "../components/Toast";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

const PATIENTS = [
  { hn: "HN-650123", name: "สมชาย ใจดี", age: 68, sex: "M", bed: "5", ward: "อายุรกรรมชาย 2", diagnosis: "Community-acquired pneumonia, Type 2 DM", risk: "high", allergies: ["Penicillin", "Sulfonamide"], tags: ["Fall risk", "On O₂ cannula 3 LPM"], doctor: "นพ.วิชัย รักษ์ไทย", admitDate: "9 ธ.ค. 2569" },
  { hn: "HN-640982", name: "วรรณา สุขใจ", age: 45, sex: "F", bed: "12", ward: "ศัลยกรรมหญิง", diagnosis: "Acute appendicitis — post appendectomy day 1", risk: "low", allergies: [], tags: ["NPO"], doctor: "พญ.กมลวรรณ ศรีสุข", admitDate: "10 ธ.ค. 2569" },
  { hn: "HN-661045", name: "ประเสริฐ มั่นคง", age: 79, sex: "M", bed: "ICU-3", ward: "หอผู้ป่วยวิกฤตอายุรกรรม", diagnosis: "Septic shock, AKI", risk: "critical", allergies: ["Aspirin"], tags: ["Isolation (Contact)", "Fall risk", "NPO"], doctor: "นพ.ธนกฤต วงศ์ใหญ่", admitDate: "8 ธ.ค. 2569" },
  { hn: "HN-659310", name: "มาลี ทองดี", age: 56, sex: "F", bed: "8", ward: "อายุรกรรมหญิง 1", diagnosis: "Congestive heart failure (NYHA III)", risk: "medium", allergies: ["Contrast media"], tags: ["Fluid restriction 1,000 ml/วัน"], doctor: "นพ.วิชัย รักษ์ไทย", admitDate: "7 ธ.ค. 2569" },
];

export default function PatientCardPage() {
  const toast = useToast();
  const [selected, setSelected] = useState("HN-650123");
  const [filter, setFilter] = useState("all");
  const list = useMemo(() => (filter === "all" ? PATIENTS : PATIENTS.filter(p => p.risk === filter)), [filter]);
  const current = PATIENTS.find(p => p.hn === selected);

  return (
    <main className={base.main}>
      <PageHead icon={IdCard} title="Patient Card" desc="การ์ดข้อมูลผู้ป่วย แสดงระดับความเสี่ยง ประวัติแพ้ยา และข้อควรระวัง" />

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="การ์ดมาตรฐาน" desc="แถบสีด้านซ้ายและป้ายแสดงระดับความเสี่ยง ประวัติแพ้ยาแสดงเด่นด้วยสีแดง"
          code={`<PatientCard name="สมชาย ใจดี" hn="HN-650123" bed="5" ward="อายุรกรรมชาย 2"\n  age={68} sex="M" diagnosis="Pneumonia" risk="high"\n  allergies={["Penicillin"]} tags={["Fall risk"]}\n  doctor="นพ.วิชัย" admitDate="9 ธ.ค. 2569" />`}>
          <PatientCard {...PATIENTS[0]} />
        </Demo>

        <Demo title="ระดับวิกฤต" desc="risk=&quot;critical&quot; ใช้กรอบสีแดงทั้งการ์ด"
          code={`<PatientCard risk="critical" tags={["Isolation (Contact)", "NPO"]} … />`}>
          <PatientCard {...PATIENTS[2]} />
        </Demo>

        <Demo wide title="รายชื่อผู้ป่วยในวอร์ด (คลิกได้)" desc="ส่ง onClick เพื่อให้การ์ดกดได้ด้วยเมาส์ / Enter / Space • กรองตามระดับความเสี่ยง"
          code={`<PatientCard {...p} compact selected={p.hn === selected} onClick={() => setSelected(p.hn)} />`}>
          <div role="radiogroup" aria-label="กรองตามความเสี่ยง" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[["all", "ทั้งหมด"], ...Object.entries(RISK_LEVELS).map(([k, v]) => [k, v.label])].map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={filter === k} className={`${u.btn} ${u.btnSm}`}
                style={filter === k ? { background: "var(--secondary-soft)", borderColor: "var(--secondary)", color: "var(--secondary)" } : undefined}
                onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {list.map(p => (
              <PatientCard key={p.hn} {...p} compact selected={p.hn === selected}
                onClick={() => { setSelected(p.hn); toast.info(`เปิดข้อมูล ${p.name} เตียง ${p.bed}`); }} />
            ))}
          </div>
          {current && <p className={`${u.small} ${u.muted}`} aria-live="polite">เลือกอยู่: {current.name} ({current.hn})</p>}
        </Demo>

        <Demo title="AllergyBanner" desc="ใช้แยกบนหัวแฟ้ม ใบสั่งยา หรือหน้าจอให้ยา"
          code={`<AllergyBanner allergies={["Penicillin", "Sulfonamide"]} />\n<AllergyBanner allergies={[]} />\n<AllergyBanner compact allergies={["Aspirin"]} />`}>
          <AllergyBanner allergies={["Penicillin", "Sulfonamide", "Ibuprofen"]} />
          <AllergyBanner allergies={[]} />
          <AllergyBanner compact allergies={["Aspirin"]} />
        </Demo>

        <Demo title="ไม่มีประวัติแพ้ยา / ความเสี่ยงต่ำ" desc="ข้อความกลาง ๆ ไม่ใช้สีแดง เพื่อไม่ให้สับสนกับผู้ป่วยที่แพ้ยา"
          code={`<PatientCard risk="low" allergies={[]} tags={["NPO"]} … />`}>
          <PatientCard {...PATIENTS[1]} />
        </Demo>
      </div>
    </main>
  );
}
