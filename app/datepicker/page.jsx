"use client";

import { Fragment, useState } from "react";
import { CalendarRange } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import DatePicker, { formatThai, fromISO, toISO } from "../components/DatePicker";

const today = toISO(new Date());
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); };
const nights = (a, b) => a && b ? Math.round((fromISO(b) - fromISO(a)) / 864e5) : 0;

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

export default function DatePickerPage() {
  const [basic, setBasic] = useState(today);
  const [birth, setBirth] = useState("");
  const [appt, setAppt] = useState("");
  const [range, setRange] = useState({ start: plus(2), end: plus(5) });
  const [req, setReq] = useState("");
  const [tried, setTried] = useState(false);

  return (
    <main className={base.main}>
      <PageHead icon={CalendarRange} title="Date Picker" desc="ตัวเลือกวันที่ภาษาไทย ปี พ.ศ. รองรับคีย์บอร์ด ช่วงวันที่ และการจำกัดวัน" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="พื้นฐาน" desc="เลือกวันเดียว กด “วันนี้” เพื่อเลือกวันปัจจุบัน"
          code={`<DatePicker label="วันที่" value={date} onChange={setDate} />`}>
          <DatePicker label="วันที่" value={basic} onChange={setBasic} />
          <p className={u.small}>ค่าที่ได้: <code>{basic || "—"}</code> {basic && `(${formatThai(basic)})`}</p>
        </Demo>

        <Demo title="วันเกิด (จำกัดไม่เกินวันนี้)" desc="กดที่ชื่อเดือน/ปี เพื่อกระโดดไปปีที่ต้องการได้เร็ว"
          code={`<DatePicker label="วันเกิด" max={today} value={birth} onChange={setBirth} />`}>
          <DatePicker label="วันเกิด" max={today} value={birth} onChange={setBirth} hint="วันหลังจากวันนี้จะเลือกไม่ได้" />
          {birth && <p className={u.small}>อายุ {Math.floor((new Date() - fromISO(birth)) / 31557600000)} ปี</p>}
        </Demo>

        <Demo title="นัดหมาย (เฉพาะวันทำการ)" desc="เลือกได้ตั้งแต่พรุ่งนี้ถึง 60 วัน และปิดวันเสาร์–อาทิตย์"
          code={`<DatePicker min={tomorrow} max={in60days}\n  disabledDays={[0, 6]} value={appt} onChange={setAppt} />`}>
          <DatePicker label="วันนัดหมาย" min={plus(1)} max={plus(60)} disabledDays={[0, 6]} value={appt} onChange={setAppt} placeholder="เลือกวันทำการ" />
        </Demo>

        <Demo title="ช่วงวันที่" desc="คลิกวันเริ่ม แล้วคลิกวันสิ้นสุด (เลื่อนเมาส์เพื่อดูช่วงก่อนเลือก)"
          code={`<DatePicker range value={{ start, end }} onChange={setRange} />`}>
          <DatePicker range label="ช่วงวันลา" min={today} value={range} onChange={setRange} />
          <p className={u.small}>{range.start && range.end ? `รวม ${nights(range.start, range.end) + 1} วัน` : "ยังเลือกไม่ครบ"}</p>
        </Demo>

        <Demo title="ตรวจสอบข้อมูล (required)" desc="แสดงข้อความ error เมื่อยังไม่ได้เลือก"
          code={`<DatePicker required error={!date && "กรุณาเลือกวันที่"} … />`}>
          <form onSubmit={e => { e.preventDefault(); setTried(true); }} style={{ display: "grid", gap: 12 }}>
            <DatePicker label="วันที่เริ่มงาน" required name="startDate" value={req} onChange={setReq} error={tried && !req ? "กรุณาเลือกวันที่" : undefined} />
            <button className={u.btnDark} style={{ justifySelf: "start" }}>ส่ง</button>
            {tried && req && <p className={u.small} style={{ color: "#15803d" }}>ส่งค่า startDate = {req}</p>}
          </form>
        </Demo>

        <section className={u.card}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 12 }}>คีย์ลัด</h2>
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 16px", margin: 0, fontSize: ".875rem" }}>
            {[["← → ↑ ↓", "เลื่อนวัน / สัปดาห์"], ["PageUp / PageDown", "เดือนก่อน / ถัดไป"], ["Home / End", "ต้น / ท้ายสัปดาห์"], ["Enter / Space", "เลือกวัน"], ["Esc", "ปิดปฏิทิน"]].map(([k, d]) => (
              <Fragment key={k}><dt><kbd style={{ padding: "2px 8px", border: "1px solid var(--line)", borderRadius: 6, fontSize: ".75rem", background: "var(--surface-2)" }}>{k}</kbd></dt><dd style={{ margin: 0 }} className={u.muted}>{d}</dd></Fragment>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
