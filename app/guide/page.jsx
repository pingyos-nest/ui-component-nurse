"use client";

import { useState } from "react";
import { BookOpen, Check, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { Badge } from "../components/Alert";
import { ProgressBar } from "../components/Progress";
import PageHead from "../page-head";

const STEPS = [
  { title: "ทำความรู้จักแดชบอร์ด", body: "หน้าแดชบอร์ดแสดงภาพรวมจำนวนผู้รับบริการ คำขอ และนัดหมาย เลื่อนเมาส์บนกราฟเพื่อดูตัวเลขของแต่ละเดือน", link: ["/", "เปิดแดชบอร์ด"] },
  { title: "จัดการนัดหมายในปฏิทิน", body: "กดปุ่ม “เพิ่มกิจกรรม” หรือดับเบิลคลิกที่วันในปฏิทินเพื่อสร้างนัดหมาย เลือกประเภทเพื่อแยกสีให้ดูง่าย", link: ["/calendar", "เปิดปฏิทิน"] },
  { title: "ค้นหาข้อมูลผู้รับบริการ", body: "ค้นหาด้วยชื่อหรือ HN เพื่อดูสัญญาณชีพ ประวัติการรับบริการ และข้อมูลการแพ้ยา", link: ["/clients", "เปิดผู้รับบริการ"] },
  { title: "สื่อสารกับทีม", body: "ใช้เมนูแชทสำหรับคุยกับเพื่อนร่วมงาน และเมนูข้อความเพื่อส่งประกาศถึงกลุ่มบุคลากร", link: ["/chats", "เปิดแชท"] },
  { title: "ตั้งค่าบัญชีของคุณ", body: "แก้ไขโปรไฟล์ เลือกการแจ้งเตือนที่ต้องการ และเปิดการยืนยันตัวตนสองขั้นตอนเพื่อความปลอดภัย", link: ["/settings", "เปิดตั้งค่า"] },
];

export default function Guide() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState([]);
  const s = STEPS[step];
  const next = () => { setDone(d => d.includes(step) ? d : [...d, step]); setStep(Math.min(step + 1, STEPS.length - 1)); };

  return (
    <main className={base.main}>
      <PageHead icon={BookOpen} title="คู่มือการใช้งาน" desc={`ทำเสร็จแล้ว ${done.length} จาก ${STEPS.length} ขั้นตอน`} />
      <ProgressBar value={done.length} max={STEPS.length} tone="green" style={{ marginBottom: 24 }} label="ความคืบหน้า" showValue valueText={`${done.length}/${STEPS.length}`} />
      <div className={u.split} style={{ gridTemplateColumns: "300px minmax(0,1fr)" }}>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
          {STEPS.map((x, i) => (
            <li key={x.title}><button onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
              style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "10px 14px", borderRadius: 16, font: "inherit", textAlign: "start", cursor: "pointer", color: "var(--text)", fontWeight: i === step ? 600 : 500, background: i === step ? "var(--surface)" : "none", border: i === step ? "1px solid var(--line)" : "1px solid transparent" }}>
              <span style={{ display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: "50%", fontSize: ".8rem", fontWeight: 600, flex: "none", background: done.includes(i) ? "#16a34a" : i === step ? "#18181b" : "#f4f4f5", color: done.includes(i) || i === step ? "#fff" : "#71717a" }}>
                {done.includes(i) ? <Check size={14} /> : i + 1}</span>{x.title}
            </button></li>
          ))}
        </ol>
        <section className={u.card} style={{ padding: 32, minHeight: 300, display: "grid", alignContent: "space-between", gap: 24 }}>
          <div>
            <Badge tone="blue">ขั้นตอนที่ {step + 1}</Badge>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 600, margin: "14px 0 10px" }}>{s.title}</h2>
            <p style={{ color: "var(--text-3)", lineHeight: 1.9, maxWidth: 560 }}>{s.body}</p>
            <Link href={s.link[0]} className={u.btn} style={{ marginTop: 20 }}>{s.link[1]} <ChevronRight size={16} /></Link>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <button className={u.btn} disabled={step === 0} onClick={() => setStep(step - 1)} style={{ opacity: step === 0 ? .4 : 1 }}><ChevronLeft size={16} />ก่อนหน้า</button>
            <button className={u.btnDark} onClick={next}>{step === STEPS.length - 1 ? "เสร็จสิ้น" : "ถัดไป"}<Check size={16} /></button>
          </div>
        </section>
      </div>
    </main>
  );
}
