"use client";

import { useState } from "react";
import { Download, FileBarChart, FileSpreadsheet, FileText, TrendingDown, TrendingUp } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Tabs from "../components/Tabs";
import PageHead from "../page-head";

const RANGES = {
  week: { labels: ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"], opd: [120, 142, 135, 160, 152, 80, 64], ipd: [22, 25, 21, 28, 26, 18, 15] },
  month: { labels: ["สัปดาห์ 1", "สัปดาห์ 2", "สัปดาห์ 3", "สัปดาห์ 4"], opd: [820, 905, 870, 960], ipd: [150, 162, 148, 171] },
  year: { labels: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."], opd: [3200, 3050, 3400, 3100, 3600, 3550, 3700, 3820, 3650, 3900, 3980, 3550], ipd: [610, 580, 640, 600, 690, 670, 700, 720, 690, 740, 760, 680] },
};
const REPORTS = [
  { name: "รายงานผู้ป่วยนอกประจำเดือน", type: "pdf", date: "1 ธ.ค. 2569", size: "1.4 MB" },
  { name: "สถิติการครองเตียง", type: "xls", date: "1 ธ.ค. 2569", size: "620 KB" },
  { name: "ตัวชี้วัดคุณภาพการพยาบาล Q3", type: "pdf", date: "15 ต.ค. 2569", size: "2.1 MB" },
  { name: "รายงานความพึงพอใจผู้รับบริการ", type: "xls", date: "1 ต.ค. 2569", size: "410 KB" },
];

function Bars({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.opd) * 1.1, H = 220;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "2%", height: H, borderBottom: "1px solid var(--line)", padding: "0 4px" }} role="img" aria-label="กราฟแท่งจำนวนผู้ป่วยนอกและผู้ป่วยใน">
        {data.labels.map((l, i) => (
          <div key={l} style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 3, height: "100%", position: "relative" }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <span style={{ width: "42%", maxWidth: 22, height: `${(data.opd[i] / max) * 100}%`, background: hover === null || hover === i ? "#7f5d99" : "#d8cae4", borderRadius: "6px 6px 0 0", transition: "background .15s" }} />
            <span style={{ width: "42%", maxWidth: 22, height: `${(data.ipd[i] / max) * 100}%`, background: hover === null || hover === i ? "#bfa9d1" : "#ebe3f2", borderRadius: "6px 6px 0 0" }} />
            {hover === i && (
              <div style={{ position: "absolute", bottom: "100%", zIndex: 2, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, padding: "8px 12px", fontSize: ".8rem", whiteSpace: "nowrap", boxShadow: "0 8px 24px #0000001a" }}>
                <strong>{l}</strong><br />ผู้ป่วยนอก {data.opd[i].toLocaleString()}<br />ผู้ป่วยใน {data.ipd[i].toLocaleString()}
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "2%", padding: "8px 4px 0" }}>{data.labels.map(l => <span key={l} className={`${u.small} ${u.muted}`} style={{ flex: 1, textAlign: "center" }}>{l}</span>)}</div>
      <div className={u.small} style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 14 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span className={u.dot} style={{ "--c": "#7f5d99" }} />ผู้ป่วยนอก</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span className={u.dot} style={{ "--c": "#bfa9d1" }} />ผู้ป่วยใน</span>
      </div>
    </div>
  );
}

export default function Reports() {
  const [range, setRange] = useState("month");
  const d = RANGES[range];
  const sum = a => a.reduce((s, x) => s + x, 0);
  const kpi = [["ผู้ป่วยนอกรวม", sum(d.opd).toLocaleString(), "+6.2%", true], ["ผู้ป่วยในรวม", sum(d.ipd).toLocaleString(), "+3.1%", true], ["อัตราครองเตียง", "84%", "-1.4%", false], ["ความพึงพอใจ", "4.7/5", "+0.2", true]];

  function exportCsv() {
    const csv = "﻿ช่วง,ผู้ป่วยนอก,ผู้ป่วยใน\n" + d.labels.map((l, i) => `${l},${d.opd[i]},${d.ipd[i]}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `report-${range}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }

  return (
    <main className={base.main}>
      <PageHead icon={FileBarChart} title="รายงาน">
        <Tabs variant="segment" label="ช่วงเวลา" value={range} onChange={setRange} items={[["week", "สัปดาห์"], ["month", "เดือน"], ["year", "ปี"]].map(([id, label]) => ({ id, label }))} />
        <button className={u.btnDark} onClick={exportCsv}><Download size={16} />ส่งออก CSV</button>
      </PageHead>
      <div className={u.grid4} style={{ marginBottom: 22 }}>
        {kpi.map(([l, v, c, up]) => (
          <div key={l} className={u.card} style={{ padding: 20 }}>
            <p className={`${u.small} ${u.muted}`}>{l}</p>
            <p style={{ fontSize: "1.75rem", fontWeight: 600 }}>{v}</p>
            <span className={u.small} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600, color: up ? "#16a34a" : "#e11d48" }}>{up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{c}</span>
          </div>
        ))}
      </div>
      <div className={u.split} style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
        <section className={u.card}><div className={u.cardTitle}><h2>จำนวนผู้รับบริการ</h2></div><Bars data={d} /></section>
        <section className={u.card}>
          <div className={u.cardTitle}><h2>รายงานล่าสุด</h2></div>
          {REPORTS.map(r => { const I = r.type === "pdf" ? FileText : FileSpreadsheet, c = r.type === "pdf" ? "#e11d48" : "#16a34a"; return (
            <div key={r.name} className={u.switchRow}>
              <span className={u.person}><span className={u.avatar} style={{ "--bg": `color-mix(in srgb,${c} 10%,white)`, "--fg": c, borderRadius: 10 }}><I size={16} /></span>
                <span><strong>{r.name}</strong><small>{r.date} · {r.size}</small></span></span>
              <button className={u.icon} aria-label={`ดาวน์โหลด ${r.name}`}><Download size={16} /></button>
            </div>); })}
        </section>
      </div>
    </main>
  );
}
