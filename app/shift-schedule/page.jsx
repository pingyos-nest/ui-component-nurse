"use client";

import { useState } from "react";
import { CalendarRange } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import ShiftSchedule, { SHIFTS } from "../components/ShiftSchedule";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

const WEEK = [
  { label: "จ.", date: "8 ธ.ค." }, { label: "อ.", date: "9 ธ.ค." }, { label: "พ.", date: "10 ธ.ค." }, { label: "พฤ.", date: "11 ธ.ค." },
  { label: "ศ.", date: "12 ธ.ค." }, { label: "ส.", date: "13 ธ.ค." }, { label: "อา.", date: "14 ธ.ค." },
];

const STAFF = [
  { id: 1, name: "พย.สุดา ใจงาม", role: "หัวหน้าหอผู้ป่วย", shifts: ["ช", "ช", "ช", "ช", "ช", "O", "O"] },
  { id: 2, name: "พย.อรุณี ศรีเมือง", role: "RN", shifts: ["บ", "บ", "O", "ด", "ด", "O", "ช"] },
  { id: 3, name: "พย.กิตติพงษ์ แสงทอง", role: "RN", shifts: ["ด", "ด", "O", "ช", "บ", "บ", "O"] },
  { id: 4, name: "พย.นันทนา วงศ์ดี", role: "RN", shifts: ["ช", "O", "บ", "บ", "O", "ด", "ด"] },
  { id: 5, name: "พย.ปิยะพร คำมา", role: "RN", shifts: ["O", "ช", "ด", "O", "ช", "ช", "บ"] },
  { id: 6, name: "สมศรี ทองคำ", role: "PN", shifts: ["ช", "บ", "ช", "O", "บ", "ช", "ด"] },
  { id: 7, name: "มานพ ใจเย็น", role: "NA", shifts: ["บ", "ด", "ช", "ช", "O", "บ", "ช"] },
];

export default function ShiftSchedulePage() {
  const [log, setLog] = useState([]);
  const [min, setMin] = useState(1);

  return (
    <main className={base.main}>
      <PageHead icon={CalendarRange} title="Shift Schedule" desc="ตารางเวรพยาบาลรายสัปดาห์ พร้อมสรุปกำลังคนต่อเวรและแจ้งเตือนเมื่อไม่ถึงขั้นต่ำ" />

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="ตารางเวรแบบแก้ไขได้" desc="คลิก (หรือ Enter / Space) เพื่อวนเวร ช → บ → ด → O → ว่าง • ปุ่มลูกศรเพื่อเลื่อนระหว่างช่อง • แถวล่างนับจำนวนคนต่อเวร"
          code={`<ShiftSchedule editable days={week} staff={staff} minPerShift={1} todayIndex={3}\n  onChange={(next, { staffId, day, code }) => save(next)} />`}>
          <label className={u.field} style={{ maxWidth: 220 }}>
            ขั้นต่ำต่อเวร (คน)
            <input type="number" min={0} max={6} value={min} onChange={e => setMin(Math.max(0, Number(e.target.value) || 0))} />
          </label>
          <ShiftSchedule editable days={WEEK} staff={STAFF} minPerShift={min} todayIndex={3} caption="ตารางเวร หอผู้ป่วยอายุรกรรมชาย 2 — สัปดาห์ 8–14 ธ.ค. 2569"
            onChange={(next, c) => {
              const p = next.find(x => x.id === c.staffId);
              setLog(l => [`${p.name} • ${WEEK[c.day].label} ${WEEK[c.day].date} → ${SHIFTS[c.code]?.label || "ว่าง"}`, ...l].slice(0, 5));
            }} />
          {log.length > 0 && (
            <ul className={`${u.small} ${u.muted}`} aria-live="polite" style={{ margin: 0, paddingInlineStart: 18 }}>
              {log.map((l, i) => <li key={i}>{l}</li>)}
            </ul>
          )}
        </Demo>

        <Demo wide title="แบบอ่านอย่างเดียว + ขั้นต่ำแยกตามเวร" desc="minPerShift เป็น object กำหนดแยกเวรได้ เช่น เวรเช้าต้องการ 3 คน"
          code={`<ShiftSchedule days={week} staff={staff} minPerShift={{ "ช": 3, "บ": 2, "ด": 2 }} />`}>
          <ShiftSchedule days={WEEK} staff={STAFF} minPerShift={{ "ช": 3, "บ": 2, "ด": 2 }} caption="ตารางเวร (อ่านอย่างเดียว)" />
        </Demo>

        <Demo title="ทีมเล็ก ไม่มีคำอธิบายรหัส" desc="showLegend={false} • ไม่กำหนดขั้นต่ำ"
          code={`<ShiftSchedule days={week.slice(0, 5)} staff={team} showLegend={false} />`}>
          <ShiftSchedule days={WEEK.slice(0, 5)} staff={STAFF.slice(0, 3)} showLegend={false} caption="ทีม A (จ.–ศ.)" />
        </Demo>

        <Demo title="รหัสเวร" desc="ค่าคงที่ SHIFTS ส่งออกจากคอมโพเนนต์"
          code={`import { SHIFTS } from "../components/ShiftSchedule";`}>
          <ul style={{ margin: 0, paddingInlineStart: 18, display: "grid", gap: 6, fontSize: ".9rem" }}>
            {Object.values(SHIFTS).map(s => <li key={s.code}><b>{s.code}</b> — เวร{s.label} {s.time && <span className={u.muted}>({s.time})</span>}</li>)}
          </ul>
        </Demo>
      </div>
    </main>
  );
}
