"use client";

import { useState } from "react";
import { Activity, FlaskConical, HeartPulse, ListChecks, Pill, Stethoscope, UserRound } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { MedicationSchedule, Timeline } from "../components/Timeline";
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

const NOTES = [
  { date: "วันพฤหัสบดีที่ 11 ธ.ค. 2569", time: "08:00", title: "รับเวรเช้า ประเมินอาการแรกรับ", description: "ผู้ป่วยรู้สึกตัวดี ถามตอบรู้เรื่อง ไอมีเสมหะสีขาวขุ่น On O₂ cannula 3 LPM", by: "พย.สุดา ใจงาม", tone: "info", icon: <UserRound size={14} />, tag: "ประเมิน" },
  { date: "วันพฤหัสบดีที่ 11 ธ.ค. 2569", time: "08:15", title: "วัดสัญญาณชีพ", description: "T 38.4 °C, HR 108, RR 24, BP 104/64, SpO₂ 93% — EWS 6 แจ้งแพทย์เวร", by: "พย.สุดา ใจงาม", tone: "warning", icon: <HeartPulse size={14} />, tag: "V/S" },
  { date: "วันพฤหัสบดีที่ 11 ธ.ค. 2569", time: "08:40", title: "แพทย์ตรวจเยี่ยม สั่งเจาะ Hemoculture x2", by: "นพ.วิชัย รักษ์ไทย", tone: "neutral", icon: <Stethoscope size={14} />, tag: "Order" },
  { date: "วันพฤหัสบดีที่ 11 ธ.ค. 2569", time: "09:00", title: "ให้ยา Ceftriaxone 2 g IV", description: "ผสม NSS 100 ml หยดใน 30 นาที ไม่มีอาการแพ้", by: "พย.สุดา ใจงาม", tone: "success", icon: <Pill size={14} />, tag: "ยา" },
  { date: "วันพฤหัสบดีที่ 11 ธ.ค. 2569", time: "10:30", title: "ผลแล็บวิกฤต: Lactate 4.2 mmol/L", description: "รายงานแพทย์ทันที ได้รับคำสั่ง NSS 1,000 ml load ใน 1 ชม.", by: "พย.สุดา ใจงาม", tone: "danger", icon: <FlaskConical size={14} />, tag: "Critical lab" },
  { date: "วันพุธที่ 10 ธ.ค. 2569", time: "22:00", title: "รับย้ายจากห้องฉุกเฉิน", description: "ด้วยอาการไข้ หอบเหนื่อย 2 วัน", by: "พย.อรุณี ศรีเมือง", tone: "info", icon: <Activity size={14} />, tag: "Admit" },
];

const MEDS = [
  { id: 1, name: "Ceftriaxone", dose: "2 g", route: "IV", frequency: "OD", note: "ผสม NSS 100 ml drip 30 นาที", times: [{ time: "09:00", status: "given", by: "พย.สุดา 09:05" }] },
  { id: 2, name: "Paracetamol 500 mg", dose: "1 tab", route: "PO", frequency: "prn q 6 hr (T ≥ 38 °C)", times: [{ time: "06:00", status: "given", by: "พย.อรุณี" }, { time: "12:00", status: "due" }, { time: "18:00", status: "pending" }, { time: "24:00", status: "pending" }] },
  { id: 3, name: "Regular Insulin (RI)", dose: "ตาม scale", route: "SC", frequency: "ac", highAlert: true, note: "DTX ก่อนให้ทุกครั้ง", times: [{ time: "07:00", status: "given", by: "พย.อรุณี DTX 182" }, { time: "11:00", status: "overdue" }, { time: "17:00", status: "pending" }] },
  { id: 4, name: "Enalapril 5 mg", dose: "1 tab", route: "PO", frequency: "OD pc เช้า", times: [{ time: "08:00", status: "held", note: "BP 92/58 งดตามแผนการรักษา" }] },
  { id: 5, name: "Omeprazole 20 mg", dose: "1 cap", route: "PO", frequency: "ac เช้า-เย็น", times: [{ time: "07:00", status: "given", by: "พย.อรุณี" }, { time: "17:00", status: "pending" }] },
];

const nowHHMM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

export default function TimelinePage() {
  const toast = useToast();
  const [meds, setMeds] = useState(MEDS);
  const [notes, setNotes] = useState(NOTES.slice(0, 5));

  function administer(med, slot, idx) {
    const t = nowHHMM();
    setMeds(ms => ms.map(m => m.id !== med.id ? m : { ...m, times: m.times.map((s, i) => i === idx ? { ...s, status: "given", by: `พย.สุดา ${t}` } : s) }));
    setNotes(n => [...n, { date: NOTES[0].date, time: t, title: `ให้ยา ${med.name} ${med.dose} ${med.route}`, description: `รอบเวลา ${slot.time}`, by: "พย.สุดา ใจงาม", tone: "success", icon: <Pill size={14} />, tag: "ยา" }]);
    toast.success(`บันทึกให้ยา ${med.name} รอบ ${slot.time} แล้ว`);
  }

  return (
    <main className={base.main}>
      <PageHead icon={ListChecks} title="Timeline / MAR" desc="ไทม์ไลน์บันทึกทางการพยาบาล และตารางบันทึกการให้ยา (Medication Administration Record)" />

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="MedicationSchedule (MAR)" desc="สถานะแต่ละรอบ: ให้แล้ว / ถึงเวลา / เลยเวลา / งดให้ / รอเวลา — มีทั้งไอคอนและข้อความ • กด “ให้ยา” เพื่อบันทึก (จะเพิ่มลงไทม์ไลน์ด้านล่าง)"
          code={`<MedicationSchedule meds={meds} onAdminister={(med, slot, i) => markGiven(med, i)} />`}>
          <MedicationSchedule meds={meds} onAdminister={administer} />
          <button type="button" className={`${u.btn} ${u.btnSm} ${u.selfStart}`} onClick={() => { setMeds(MEDS); setNotes(NOTES.slice(0, 5)); }}>รีเซ็ต</button>
        </Demo>

        <Demo title="Timeline — บันทึกทางการพยาบาล" desc="รายการที่ให้ยาจาก MAR จะปรากฏต่อท้าย"
          code={`<Timeline items={[{ time: "08:00", title: "รับเวร", description: "…",\n  by: "พย.สุดา", tone: "info", icon: <UserRound size={14} />, tag: "ประเมิน" }]} />`}>
          <Timeline items={notes} groupByDate={false} label="บันทึกทางการพยาบาล" />
        </Demo>

        <Demo title="จัดกลุ่มตามวันที่ + แบบ compact" desc="ใส่ date ในแต่ละรายการเพื่อแสดงหัวข้อวันที่ • variant=&quot;compact&quot; ซ่อนรายละเอียด"
          code={`<Timeline variant="compact" items={items /* มี date */} />`}>
          <Timeline items={NOTES} variant="compact" label="ประวัติการดูแล" />
        </Demo>

        <Demo title="Timeline แบบไม่มีไอคอน" desc="ใช้จุดสีตาม tone แทนไอคอน"
          code={`<Timeline items={[{ time: "14:00", title: "ย้ายไปห้องผ่าตัด", tone: "warning" }]} />`}>
          <Timeline items={[
            { time: "13:00", title: "เตรียมผ่าตัด: NPO, ถอดฟันปลอม, ลงนามยินยอม", tone: "info" },
            { time: "13:45", title: "ให้ยาก่อนผ่าตัด Cefazolin 1 g IV", tone: "success" },
            { time: "14:00", title: "ย้ายไปห้องผ่าตัด", tone: "warning", by: "พนักงานเปล" },
            { time: "16:30", title: "รับกลับจากห้องพักฟื้น", tone: "neutral" },
          ]} />
        </Demo>

        <Demo title="สถานะว่าง" desc="เมื่อไม่มีรายการ"
          code={`<Timeline items={[]} />\n<MedicationSchedule meds={[]} />`}>
          <Timeline items={[]} />
        </Demo>
      </div>
    </main>
  );
}
