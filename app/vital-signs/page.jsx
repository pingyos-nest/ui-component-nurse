"use client";

import { useState } from "react";
import { HeartPulse } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { VitalSign, VitalSignsForm, VitalSignsPanel, VITAL_RANGES, calcEWS } from "../components/VitalSigns";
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

const STABLE = { hr: 78, bp: "124/76", rr: 16, temp: 36.8, spo2: 98, pain: 2 };
const STABLE_HISTORY = {
  hr: [82, 80, 84, 79, 78], bp: ["130/80", "128/78", "126/78", "122/74", "124/76"], rr: [18, 18, 16, 16, 16],
  temp: [37.4, 37.2, 37.0, 36.9, 36.8], spo2: [96, 97, 97, 98, 98], pain: [5, 4, 3, 3, 2],
};
const DETERIORATING = { hr: 124, bp: "92/58", rr: 26, temp: 38.9, spo2: 91, pain: 7, o2: true, avpu: "A" };
const DET_HISTORY = {
  hr: [96, 104, 110, 118, 124], bp: ["118/72", "110/68", "104/64", "96/60", "92/58"], rr: [20, 22, 22, 24, 26],
  temp: [37.8, 38.2, 38.5, 38.7, 38.9], spo2: [95, 94, 93, 92, 91], pain: [4, 5, 6, 6, 7],
};

export default function VitalSignsPage() {
  const toast = useToast();
  const [records, setRecords] = useState([{ ...STABLE, time: "06:00" }]);
  const latest = records[records.length - 1];
  const history = Object.fromEntries(Object.keys(VITAL_RANGES).map(k => [k, records.map(r => r[k]).filter(v => v != null)]));

  return (
    <main className={base.main}>
      <PageHead icon={HeartPulse} title="Vital Signs" desc="สัญญาณชีพ ช่วงค่าปกติของผู้ใหญ่ แนวโน้ม และคะแนนเตือนล่วงหน้า (Early Warning Score)" />

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="VitalSign — สถานะอัตโนมัติ" desc="ปกติ / เฝ้าระวัง / วิกฤต คำนวณจาก VITAL_RANGES แสดงด้วยสี + ไอคอน + ข้อความ (ไม่ใช้สีอย่างเดียว)"
          code={`<VitalSign type="hr" value={78} history={[82, 80, 84, 79, 78]} time="08:00" />\n<VitalSign type="bp" value="185/110" />\n<VitalSign type="spo2" value={88} />`}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
            <VitalSign type="hr" value={78} history={STABLE_HISTORY.hr} time="08:00" />
            <VitalSign type="bp" value="152/94" history={["138/86", "144/90", "150/92", "152/94"]} time="08:00" />
            <VitalSign type="temp" value={39.6} history={[37.8, 38.4, 39.0, 39.6]} time="08:00" />
            <VitalSign type="spo2" value={88} history={[95, 93, 90, 88]} time="08:00" />
            <VitalSign type="rr" value={18} time="08:00" />
            <VitalSign type="pain" value={5} time="08:00" />
          </div>
        </Demo>

        <Demo title="VitalSignsPanel — ผู้ป่วยอาการคงที่" desc="รวมทุกค่าพร้อม EWS (NEWS2-like)"
          code={`<VitalSignsPanel vitals={vitals} history={history} time="08:00" />`}>
          <VitalSignsPanel title="เตียง 12 — วรรณา สุขใจ" vitals={STABLE} history={STABLE_HISTORY} time="08:00 น." />
        </Demo>

        <Demo title="VitalSignsPanel — อาการทรุดลง" desc="ได้รับ O₂ เสริม • EWS สูง → แจ้งทีม RRT"
          code={`calcEWS({ hr: 124, bp: "92/58", rr: 26, temp: 38.9, spo2: 91, o2: true })\n// → { score: ${calcEWS(DETERIORATING).score}, level: "${calcEWS(DETERIORATING).level}" }`}>
          <VitalSignsPanel title="เตียง 5 — สมชาย ใจดี" vitals={DETERIORATING} history={DET_HISTORY} time="08:00 น." />
        </Demo>

        <Demo title="VitalSignsForm — บันทึกสัญญาณชีพ" desc="แสดงสถานะทันทีขณะพิมพ์ • ตรวจค่าที่ไม่สมเหตุสมผล • EWS คำนวณสด"
          code={`<VitalSignsForm onSubmit={v => save(v)} />\n// v = { hr, bp: "120/80", rr, temp, spo2, pain, o2, avpu, time }`}>
          <VitalSignsForm onSubmit={v => { setRecords(r => [...r, v]); toast.success(`บันทึกสัญญาณชีพเวลา ${v.time} น. แล้ว`); }} />
        </Demo>

        <Demo title="ผลลัพธ์ล่าสุดจากฟอร์ม" desc="เพิ่มข้อมูลจากฟอร์มด้านซ้ายเพื่อดูแนวโน้ม (sparkline) อัปเดต"
          code={`<VitalSignsPanel vitals={latest} history={history} />`}>
          <VitalSignsPanel title={`บันทึกแล้ว ${records.length} ครั้ง`} vitals={latest} history={history} time={`${latest.time} น.`} />
          <button type="button" className={`${u.btn} ${u.btnSm} ${u.selfStart}`} onClick={() => setRecords([{ ...STABLE, time: "06:00" }])}>ล้างข้อมูล</button>
        </Demo>

        <Demo wide title="VITAL_RANGES (ผู้ใหญ่)" desc="ค่าอ้างอิงที่ใช้คำนวณสถานะ — ปรับเปลี่ยนได้ตามนโยบายของโรงพยาบาล"
          code={`import { VITAL_RANGES } from "../components/VitalSigns";\nVITAL_RANGES.hr // { normal: [60, 100], warning: [50, 120], … }`}>
          <div className={u.scroll}>
            <table className={u.table} style={{ minWidth: 520 }}>
              <caption style={{ textAlign: "start", padding: "0 0 8px", fontSize: ".8rem", color: "var(--muted)" }}>ช่วงค่านอกช่วงเฝ้าระวังถือเป็นวิกฤต</caption>
              <thead><tr><th scope="col">สัญญาณชีพ</th><th scope="col">หน่วย</th><th scope="col">ปกติ</th><th scope="col">เฝ้าระวัง</th></tr></thead>
              <tbody>
                {Object.entries(VITAL_RANGES).map(([k, r]) => (
                  <tr key={k}>
                    <th scope="row" style={{ fontWeight: 600, color: "var(--text)", fontSize: ".85rem" }}>{r.label} ({r.short})</th>
                    <td>{r.unit}</td>
                    <td>{r.normal.join("–")}{k === "bp" && ` / ${r.dia.normal.join("–")}`}</td>
                    <td>{r.warning.join("–")}{k === "bp" && ` / ${r.dia.warning.join("–")}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Demo>
      </div>
    </main>
  );
}
