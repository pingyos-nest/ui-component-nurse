"use client";

import { useState } from "react";
import DataTable from "./components/DataTable";
import { DropdownMenu } from "./components/Select";
import { Badge } from "./components/Alert";
import { useToast } from "./components/Toast";
import { AutoBreadcrumb } from "./components/Breadcrumb";
import Tooltip, { TooltipCard } from "./components/Tooltip";
import { ProgressBar, ProgressRing } from "./components/Progress";
import {
  Bed, Calendar, Clock, Download, Ellipsis, EyeOff, Maximize2, RefreshCw, Pencil, Tag, TrendingDown, TrendingUp, Users,
} from "lucide-react";
import s from "./dashboard.module.css";
import { cols, countries, dots, LAT_TOP, rows as mapRows, STEP } from "./worldmap";
import { current, kpis, months, previous, rows, stats, statusLabel } from "./data";

const statIcons = { users: Users, bed: Bed, calendar: Calendar, clock: Clock };

function LineChart() {
  const W = 640, H = 300, P = { l: 40, r: 40, t: 10, b: 30 }, max = 80;
  const [hover, setHover] = useState(null);
  const x = i => P.l + (i / (current.length - 1)) * (W - P.l - P.r);
  const y = v => P.t + (1 - v / max) * (H - P.t - P.b);
  const path = d => d.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${path(current)} L${x(current.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 10, 20, 30, 40, 50, 60, 70, 80];

  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (current.length - 1));
    setHover(Math.max(0, Math.min(current.length - 1, i)));
  }

  return (
    <div className={s.chartWrap}>
      <svg viewBox={`0 0 ${W} ${H}`} className={s.chart} onMouseMove={move} onMouseLeave={() => setHover(null)}
        role="img" aria-label="กราฟจำนวนคำขอรายเดือน เทียบช่วงปัจจุบันกับช่วงก่อนหน้า">
        <defs>
          <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#7f5d99" stopOpacity=".14" /><stop offset="1" stopColor="#7f5d99" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map(t => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className={s.gridLine} />
            <text x={P.l - 10} y={y(t) + 4} textAnchor="end" className={s.axis}>{t ? `${t}k` : 0}</text>
            <text x={W - P.r + 10} y={y(t) + 4} className={s.axis}>{t ? `${t}k` : 0}</text>
          </g>
        ))}
        {months.map((m, i) => (
          <text key={m} x={P.l + (i / (months.length - 1)) * (W - P.l - P.r)} y={H - 6} textAnchor="middle" className={s.axis}>{m}</text>
        ))}
        <path d={area} fill="url(#fill)" />
        <path d={path(previous)} className={s.linePrev} />
        <path d={path(current)} className={s.lineCur} />
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={y(0)} className={s.cursor} />
            <circle cx={x(hover)} cy={y(current[hover])} r="5" className={s.dotCur} />
            <circle cx={x(hover)} cy={y(previous[hover])} r="4" className={s.dotPrev} />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className={s.tooltip} style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(current[hover]) / H) * 100}%` }}>
          <strong>จำนวนคำขอ</strong>
          <p><i style={{ background: "#7f5d99" }} />ช่วงปัจจุบัน<b>{(current[hover] * 1000).toLocaleString()}</b></p>
          <p><i style={{ background: "#a98cc0" }} />ช่วงก่อนหน้า<b>{(previous[hover] * 1000).toLocaleString()}</b></p>
        </div>
      )}
      <div className={s.legend}><span><i style={{ background: "#7f5d99" }} />รายเดือน</span><span><i style={{ background: "#a98cc0" }} />ค่าเฉลี่ยเดือน</span></div>
    </div>
  );
}

function Card({ title, children, className = "" }) {
  const toast = useToast();
  return (
    <section className={`${s.card} ${className}`}>
      <header className={s.cardHead}><h2>{title}</h2><DropdownMenu label={`ตัวเลือก ${title}`} trigger={<button className={s.iconBtn} aria-label={`ตัวเลือก ${title}`}><Ellipsis size={18} /></button>} items={[
        { heading: title },
        { label: "รีเฟรชข้อมูล", icon: <RefreshCw size={16} />, shortcut: "R", onClick: () => toast.success(`รีเฟรช “${title}” แล้ว`) },
        { label: "ดาวน์โหลดรูปภาพ", icon: <Download size={16} />, onClick: () => toast("เริ่มดาวน์โหลด…") },
        { label: "ขยายเต็มจอ", icon: <Maximize2 size={16} />, disabled: true },
        "separator",
        { label: "ซ่อนการ์ด", icon: <EyeOff size={16} />, danger: true, onClick: () => toast(`ซ่อน “${title}” แล้ว (ตัวอย่าง)`) },
      ]} /></header>
      {children}
    </section>
  );
}

function DotMap() {
  const [active, setActive] = useState(null);
  return (
    <svg viewBox={`0 0 ${cols} ${mapRows}`} className={s.map} role="img" aria-label="แผนที่ผู้รับบริการตามประเทศ">
      {dots.map(({ c, r, color }) => (
        <circle key={`${c}-${r}`} cx={c + 0.5} cy={r + 0.5} r={0.36}
          fill={color && (!active || active === color) ? color : "var(--line-strong)"} opacity={color ? 1 : 0.7} />
      ))}
      {countries.map(k => (
        <Tooltip key={k.name} delay={0} content={<TooltipCard title={k.name}>ผู้รับบริการ {k.value}%</TooltipCard>}>
          <circle cx={(k.lon + 180) / STEP} cy={(LAT_TOP - k.lat) / STEP} r={k.r / STEP} tabIndex={0} aria-label={`${k.name} ${k.value}%`}
            fill="transparent" style={{ outline: "none" }} onMouseEnter={() => setActive(k.color)} onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(k.color)} onBlur={() => setActive(null)} />
        </Tooltip>
      ))}
    </svg>
  );
}

const STATUS_TONE = { pending: "red", confirmed: "blue", complete: "green" };
const requestColumns = [
  { key: "id", label: "เลขที่", sortable: true, hideable: false, render: r => <span className={s.mono}>{r.id}</span> },
  { key: "name", label: "ผู้รับบริการ", sortable: true, render: r => <span className={s.person}><span className={s.avatarSm}>{r.name[0]}</span>{r.name}</span> },
  { key: "dept", label: "แผนก", sortable: true },
  { key: "date", label: "วันที่", sortable: true, value: r => `${r.date} ${r.time}`, render: r => <>{r.date} <span className={s.mono}>{r.time}</span></> },
  { key: "status", label: "สถานะ", sortable: true, value: r => statusLabel[r.status], render: r => <Badge tone={STATUS_TONE[r.status]} dot>{statusLabel[r.status]}</Badge> },
];

function RequestsTable() {
  return (
    <section className={s.span2} style={{ display: "grid", gap: 14, alignContent: "start", minWidth: 0 }}>
      <h2 style={{ fontSize: "1rem", fontWeight: 600, paddingInline: 4 }}>นัดหมายล่าสุด</h2>
      <DataTable rows={rows} columns={requestColumns} pageSizes={[5, 10]} exportName="recent-appointments"
        searchPlaceholder="ค้นหาชื่อ / เลขที่"
        filters={[{ key: "status", label: "สถานะ", options: Object.entries(statusLabel) }]} />
    </section>
  );
}

export default function Dashboard() {
  return (
  <main className={s.main}>
    <AutoBreadcrumb extra={[{ label: "ภาพรวม" }]} className={s.crumb} />
    <div className={s.pageHead}>
      <span className={s.circleIcon}><Tag size={18} /></span>
      <h1>แดชบอร์ดภาพรวม</h1>
      <button className={s.pill}><Pencil size={16} />ปรับแต่ง</button>
    </div>

    <div className={s.stats}>
      {stats.map(({ label, value, change, up, icon }) => {
        const I = statIcons[icon];
        return (
          <div key={label} className={s.stat}>
            <span className={s.circleIcon}><I size={18} /></span>
            <div><p>{label}</p><strong>{value}</strong></div>
            <em className={up ? s.up : s.down}>{change}</em>
          </div>
        );
      })}
    </div>

    <div className={s.grid}>
      <Card title="สถิติคำขอบริการ" className={s.span2}>
        <div className={s.kpis}>
          {kpis.map(k => (
            <div key={k.label}>
              <p><i style={{ background: k.dot }} />{k.label}</p>
              <strong>{k.value}</strong>
              <span className={k.up ? s.up : s.down}>{k.up ? <TrendingUp size={16} /> : <TrendingDown size={16} />}{k.change}</span>
              <small>{k.last}</small>
            </div>
          ))}
        </div>
        <LineChart />
      </Card>

      <Card title="แผนที่ผู้รับบริการ">
        <DotMap />
        <ul className={s.bars}>
          {countries.map(d => (
            <li key={d.name}>
              <div><span>{d.name}</span><b>{d.value}%</b></div>
              <ProgressBar size="sm" value={d.value} tone={d.color} />
            </li>
          ))}
        </ul>
      </Card>

      <RequestsTable />

      <Card title="ความคืบหน้าเป้าหมาย">
        <div className={s.ringWrap}><ProgressRing value={75} size={180} thickness={14} label="ของเป้าหมายเดือนนี้" /></div>
        <ul className={s.goalList}>
          <li><span>นัดหมายที่ยืนยัน</span><b>1,620 / 2,160</b></li>
          <li><span>แบบประเมินความพึงพอใจ</span><b>4.7 / 5</b></li>
          <li><span>คำขอค้างเกิน 3 วัน</span><b className={s.down}>9</b></li>
        </ul>
      </Card>
    </div>
  </main>
  );
}
