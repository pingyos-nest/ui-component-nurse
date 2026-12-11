"use client";

import { useId, useMemo, useState } from "react";
import { Activity, CircleCheck, Droplet, Frown, Gauge, HeartPulse, OctagonAlert, Thermometer, TriangleAlert, Wind } from "lucide-react";
import s from "./VitalSigns.module.css";

/**
 * Adult reference ranges. A value inside `normal` is normal, inside `warning` (but outside normal)
 * is warning, anything outside `warning` is critical. `limits` = physiologically plausible input bounds.
 * BP uses systolic for status; diastolic has its own `dia` ranges.
 */
export const VITAL_RANGES = {
  hr: { label: "ชีพจร", short: "HR", unit: "ครั้ง/นาที", normal: [60, 100], warning: [50, 120], limits: [20, 250], step: 1 },
  bp: { label: "ความดันโลหิต", short: "BP", unit: "mmHg", normal: [100, 139], warning: [90, 179], limits: [40, 300], step: 1,
    dia: { normal: [60, 89], warning: [50, 109], limits: [20, 200] } },
  rr: { label: "อัตราการหายใจ", short: "RR", unit: "ครั้ง/นาที", normal: [12, 20], warning: [9, 24], limits: [0, 70], step: 1 },
  temp: { label: "อุณหภูมิ", short: "T", unit: "°C", normal: [36.1, 37.9], warning: [35.1, 39.0], limits: [30, 45], step: 0.1 },
  spo2: { label: "ออกซิเจนในเลือด", short: "SpO₂", unit: "%", normal: [96, 100], warning: [92, 95], limits: [50, 100], step: 1 },
  pain: { label: "ระดับความปวด", short: "Pain", unit: "/10", normal: [0, 3], warning: [0, 6], limits: [0, 10], step: 1 },
};

const ICONS = { hr: HeartPulse, bp: Gauge, rr: Wind, temp: Thermometer, spo2: Droplet, pain: Frown };
export const STATUS = {
  normal: { label: "ปกติ", Icon: CircleCheck },
  warning: { label: "เฝ้าระวัง", Icon: TriangleAlert },
  critical: { label: "วิกฤต", Icon: OctagonAlert },
};
const RANK = { normal: 0, warning: 1, critical: 2 };
const within = (v, [a, b]) => v >= a && v <= b;
const num = v => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));

/** Parse "120/80" | {sys, dia} | 120 → { sys, dia } */
export function parseBP(v) {
  if (v == null || v === "") return { sys: null, dia: null };
  if (typeof v === "object") return { sys: num(v.sys), dia: num(v.dia) };
  const [a, b] = String(v).split("/");
  return { sys: num(a), dia: num(b) };
}

function rangeStatus(v, r) {
  if (v == null) return null;
  if (within(v, r.normal)) return "normal";
  if (within(v, r.warning)) return "warning";
  return "critical";
}

/** vitalStatus("hr", 112) → "warning"; vitalStatus("bp", "185/95") → "critical"; null when empty */
export function vitalStatus(type, value) {
  const r = VITAL_RANGES[type];
  if (!r) return null;
  if (type === "bp") {
    const { sys, dia } = parseBP(value);
    const a = rangeStatus(sys, r), b = rangeStatus(dia, r.dia);
    if (!a && !b) return null;
    return RANK[a] >= (RANK[b] ?? -1) ? a : b;
  }
  return rangeStatus(num(value), r);
}

const fmt = (type, v) => {
  if (v == null || v === "") return "—";
  if (type === "bp") { const { sys, dia } = parseBP(v); return `${sys ?? "—"}/${dia ?? "—"}`; }
  return type === "temp" ? Number(v).toFixed(1) : String(v);
};

/* ---------- Sparkline ---------- */
function Sparkline({ type, history, status }) {
  const r = VITAL_RANGES[type];
  const vals = history.map(h => (type === "bp" ? parseBP(h).sys : num(h))).filter(v => v != null);
  if (vals.length < 2) return null;
  const W = 120, H = 34, P = 3;
  const lo = Math.min(...vals, r.normal[0]), hi = Math.max(...vals, r.normal[1]);
  const span = hi - lo || 1;
  const x = i => P + (i * (W - P * 2)) / (vals.length - 1);
  const y = v => H - P - ((v - lo) / span) * (H - P * 2);
  const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const first = vals[0], last = vals[vals.length - 1];
  const dir = last > first ? "เพิ่มขึ้น" : last < first ? "ลดลง" : "คงที่";
  return (
    <svg className={s.spark} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
      aria-label={`แนวโน้ม ${vals.length} ครั้งล่าสุด: ${vals.join(", ")} (${dir})`}>
      <rect className={s.band} x="0" width={W} y={y(r.normal[1])} height={Math.max(0, y(r.normal[0]) - y(r.normal[1]))} />
      <polyline className={s.line} points={pts} fill="none" />
      <circle className={s.lastDot} data-status={status || "normal"} cx={x(vals.length - 1)} cy={y(last)} r="2.6" />
    </svg>
  );
}

/**
 * <VitalSign type="hr|bp|rr|temp|spo2|pain" value={88 | "120/80"} unit? label?
 *            history={[82, 85, 90, 88]} time="08:00" size="md|sm" />
 * Status (normal/warning/critical) is computed from VITAL_RANGES and conveyed by color + icon + text.
 */
export function VitalSign({ type, value, unit, label, history, time, size = "md", className = "" }) {
  const r = VITAL_RANGES[type];
  const status = vitalStatus(type, value);
  const I = ICONS[type] || Activity;
  const st = status ? STATUS[status] : null;
  const name = label || r?.label || type;
  const u = unit ?? r?.unit ?? "";
  const shown = fmt(type, value);
  const rangeText = r ? (type === "bp" ? `ปกติ ${r.normal[0]}–${r.normal[1]}/${r.dia.normal[0]}–${r.dia.normal[1]}` : `ปกติ ${r.normal[0]}–${r.normal[1]}`) : "";
  return (
    <div className={`${s.tile} ${size === "sm" ? s.sm : ""} ${className}`} data-status={status || "none"} role="group"
      aria-label={`${name} ${shown} ${u}${st ? ` สถานะ${st.label}` : ""}`}>
      <div className={s.tileHead}>
        <span className={s.tIcon} aria-hidden="true"><I size={16} /></span>
        <span className={s.tName}>{name}<abbr className={s.short} title={name}>{r?.short}</abbr></span>
        {st && <span className={s.status}><st.Icon size={13} aria-hidden="true" />{st.label}</span>}
      </div>
      <div className={s.valueRow}>
        <span className={s.value}>{shown}</span>
        <span className={s.unit}>{u}</span>
      </div>
      {history?.length > 1 && <Sparkline type={type} history={history} status={status} />}
      <div className={s.tileFoot}>
        <span>{rangeText}</span>
        {time && <time>{time}</time>}
      </div>
    </div>
  );
}

/* ---------- Early Warning Score (NEWS2-like) ---------- */
const band = (v, rules) => { for (const [test, pts] of rules) if (test(v)) return pts; return 0; };

/**
 * calcEWS({ hr, bp, rr, temp, spo2, o2?: boolean, avpu?: "A"|"C"|"V"|"P"|"U" })
 * → { score, level: "low"|"low-medium"|"medium"|"high", label, breakdown: { rr, spo2, o2, sbp, hr, avpu, temp } }
 * NEWS2 SpO2 scale 1. Missing values score 0. Clinical decision support only.
 */
export function calcEWS(v = {}) {
  const rr = num(v.rr), spo2 = num(v.spo2), sbp = parseBP(v.bp).sys, hr = num(v.hr), temp = num(v.temp);
  const b = {
    rr: rr == null ? 0 : band(rr, [[x => x <= 8, 3], [x => x <= 11, 1], [x => x <= 20, 0], [x => x <= 24, 2], [() => true, 3]]),
    spo2: spo2 == null ? 0 : band(spo2, [[x => x <= 91, 3], [x => x <= 93, 2], [x => x <= 95, 1], [() => true, 0]]),
    o2: v.o2 ? 2 : 0,
    sbp: sbp == null ? 0 : band(sbp, [[x => x <= 90, 3], [x => x <= 100, 2], [x => x <= 110, 1], [x => x <= 219, 0], [() => true, 3]]),
    hr: hr == null ? 0 : band(hr, [[x => x <= 40, 3], [x => x <= 50, 1], [x => x <= 90, 0], [x => x <= 110, 1], [x => x <= 130, 2], [() => true, 3]]),
    avpu: v.avpu && v.avpu !== "A" ? 3 : 0,
    temp: temp == null ? 0 : band(temp, [[x => x <= 35, 3], [x => x <= 36, 1], [x => x <= 38, 0], [x => x <= 39, 1], [() => true, 2]]),
  };
  const score = Object.values(b).reduce((a, c) => a + c, 0);
  const anyThree = Object.values(b).some(p => p >= 3);
  const level = score >= 7 ? "high" : score >= 5 ? "medium" : anyThree ? "low-medium" : "low";
  return { score, level, label: EWS_LEVELS[level].label, breakdown: b };
}

export const EWS_LEVELS = {
  low: { label: "ความเสี่ยงต่ำ", action: "ประเมินซ้ำตามรอบปกติ (ทุก 4–12 ชม.)", status: "normal" },
  "low-medium": { label: "ต่ำ–ปานกลาง", action: "มีพารามิเตอร์ได้ 3 คะแนน แจ้งพยาบาลหัวหน้าเวรประเมินทันที", status: "warning" },
  medium: { label: "ปานกลาง", action: "แจ้งแพทย์ประเมินด่วน เฝ้าระวังอย่างน้อยทุก 1 ชม.", status: "warning" },
  high: { label: "สูง", action: "แจ้งทีมตอบสนองเร่งด่วน (RRT) ทันที เฝ้าระวังต่อเนื่อง", status: "critical" },
};

/**
 * <VitalSignsPanel vitals={{ hr, bp, rr, temp, spo2, pain, o2, avpu }} history={{ hr: [...], ... }}
 *                  time="08:00" showEWS title="สัญญาณชีพล่าสุด" types={["hr","bp","rr","temp","spo2","pain"]} />
 */
export function VitalSignsPanel({ vitals = {}, history = {}, time, showEWS = true, title = "สัญญาณชีพ", types = ["hr", "bp", "rr", "temp", "spo2", "pain"], className = "" }) {
  const ews = useMemo(() => calcEWS(vitals), [vitals]);
  const lv = EWS_LEVELS[ews.level];
  const st = STATUS[lv.status];
  const id = useId();
  return (
    <section className={`${s.panel} ${className}`} aria-labelledby={`${id}-t`}>
      <div className={s.panelHead}>
        <h3 id={`${id}-t`}>{title}</h3>
        {time && <span className={s.muted}>บันทึกเมื่อ <time>{time}</time></span>}
      </div>
      {showEWS && (
        <div className={s.ews} data-status={lv.status} role={lv.status === "critical" ? "alert" : "status"}>
          <div className={s.ewsScore} aria-hidden="true"><b>{ews.score}</b><small>EWS</small></div>
          <div className={s.ewsBody}>
            <strong><st.Icon size={15} aria-hidden="true" /> Early Warning Score {ews.score} — {lv.label}</strong>
            <p>{lv.action}</p>
            {(vitals.o2 || (vitals.avpu && vitals.avpu !== "A")) && (
              <p className={s.ewsNote}>{vitals.o2 ? "ได้รับออกซิเจนเสริม" : ""}{vitals.o2 && vitals.avpu && vitals.avpu !== "A" ? " • " : ""}{vitals.avpu && vitals.avpu !== "A" ? `ระดับความรู้สึกตัว: ${vitals.avpu}` : ""}</p>
            )}
          </div>
        </div>
      )}
      <div className={s.grid}>
        {types.map(t => <VitalSign key={t} type={t} value={vitals[t]} history={history[t]} />)}
      </div>
    </section>
  );
}

/* ---------- Form ---------- */
const FIELDS = [
  { key: "hr", ...VITAL_RANGES.hr },
  { key: "sys", type: "bp", label: "ความดันตัวบน (SBP)", unit: "mmHg", limits: VITAL_RANGES.bp.limits, step: 1 },
  { key: "dia", type: "bp", label: "ความดันตัวล่าง (DBP)", unit: "mmHg", limits: VITAL_RANGES.bp.dia.limits, step: 1 },
  { key: "rr", ...VITAL_RANGES.rr },
  { key: "temp", ...VITAL_RANGES.temp },
  { key: "spo2", ...VITAL_RANGES.spo2 },
];

function fieldStatus(f, raw) {
  const v = num(raw);
  if (raw === "" || raw == null) return { kind: "empty" };
  if (v == null || v < f.limits[0] || v > f.limits[1]) return { kind: "error", text: `ค่าไม่สมเหตุสมผล (${f.limits[0]}–${f.limits[1]})` };
  const st = f.key === "sys" ? rangeStatus(v, VITAL_RANGES.bp) : f.key === "dia" ? rangeStatus(v, VITAL_RANGES.bp.dia) : rangeStatus(v, VITAL_RANGES[f.key]);
  return { kind: st, text: STATUS[st].label };
}

/**
 * <VitalSignsForm initial={{ hr: 80, ... }} onSubmit={v => …} submitLabel="บันทึกสัญญาณชีพ" />
 * onSubmit receives { hr, bp: "120/80", rr, temp, spo2, pain, o2, avpu, time } (numbers; empty → null).
 * Each input shows live status (icon + text) and blocks submit on implausible values.
 */
export function VitalSignsForm({ initial = {}, onSubmit, onCancel, submitLabel = "บันทึกสัญญาณชีพ", className = "" }) {
  const id = useId();
  const startBP = parseBP(initial.bp);
  const [f, setF] = useState({
    hr: initial.hr ?? "", sys: startBP.sys ?? "", dia: startBP.dia ?? "", rr: initial.rr ?? "",
    temp: initial.temp ?? "", spo2: initial.spo2 ?? "", pain: initial.pain ?? 0, o2: !!initial.o2, avpu: initial.avpu || "A",
  });
  const [tried, setTried] = useState(false);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const statuses = Object.fromEntries(FIELDS.map(fd => [fd.key, fieldStatus(fd, f[fd.key])]));
  const errors = FIELDS.filter(fd => statuses[fd.key].kind === "error");
  const filled = FIELDS.filter(fd => statuses[fd.key].kind !== "empty").length;
  const bp = f.sys !== "" || f.dia !== "" ? `${f.sys}/${f.dia}` : null;
  const live = calcEWS({ hr: f.hr, bp, rr: f.rr, temp: f.temp, spo2: f.spo2, o2: f.o2, avpu: f.avpu });
  const painSt = rangeStatus(Number(f.pain), VITAL_RANGES.pain);

  function submit(e) {
    e.preventDefault();
    setTried(true);
    if (errors.length || filled === 0) return;
    const now = new Date();
    onSubmit?.({
      hr: num(f.hr), bp, rr: num(f.rr), temp: num(f.temp), spo2: num(f.spo2), pain: Number(f.pain),
      o2: f.o2, avpu: f.avpu, time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    });
  }

  return (
    <form className={`${s.form} ${className}`} onSubmit={submit} noValidate aria-describedby={`${id}-ews`}>
      <div className={s.formGrid}>
        {FIELDS.map(fd => {
          const st = statuses[fd.key];
          const S = STATUS[st.kind];
          return (
            <div key={fd.key} className={s.field} data-status={st.kind}>
              <label htmlFor={`${id}-${fd.key}`}>{fd.label}<span className={s.unitTag}>{fd.unit}</span></label>
              <input id={`${id}-${fd.key}`} type="number" inputMode="decimal" step={fd.step} min={fd.limits[0]} max={fd.limits[1]}
                value={f[fd.key]} onChange={e => set(fd.key, e.target.value)} aria-invalid={st.kind === "error" || undefined}
                aria-describedby={`${id}-${fd.key}-st`} />
              <span id={`${id}-${fd.key}-st`} className={s.fieldStatus} aria-live="polite">
                {st.kind === "error" && <><OctagonAlert size={13} aria-hidden="true" />{st.text}</>}
                {S && <><S.Icon size={13} aria-hidden="true" />{S.label}</>}
                {st.kind === "empty" && <span className={s.muted}>ยังไม่กรอก</span>}
              </span>
            </div>
          );
        })}
        <div className={s.field} data-status={painSt}>
          <label htmlFor={`${id}-pain`}>ระดับความปวด<span className={s.unitTag}>0–10</span></label>
          <div className={s.painRow}>
            <input id={`${id}-pain`} type="range" min="0" max="10" step="1" value={f.pain} onChange={e => set("pain", e.target.value)}
              aria-valuetext={`${f.pain} จาก 10 ${STATUS[painSt].label}`} />
            <output htmlFor={`${id}-pain`} className={s.painVal}>{f.pain}</output>
          </div>
          <span className={s.fieldStatus}>{(() => { const P = STATUS[painSt]; return <><P.Icon size={13} aria-hidden="true" />{P.label}</>; })()}</span>
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-avpu`}>ระดับความรู้สึกตัว (AVPU)</label>
          <select id={`${id}-avpu`} value={f.avpu} onChange={e => set("avpu", e.target.value)}>
            <option value="A">A — รู้สึกตัวดี</option>
            <option value="C">C — สับสนใหม่</option>
            <option value="V">V — ตอบสนองต่อเสียง</option>
            <option value="P">P — ตอบสนองต่อความเจ็บปวด</option>
            <option value="U">U — ไม่ตอบสนอง</option>
          </select>
        </div>
        <label className={s.check}>
          <input type="checkbox" checked={f.o2} onChange={e => set("o2", e.target.checked)} />
          ได้รับออกซิเจนเสริม
        </label>
      </div>

      <div id={`${id}-ews`} className={s.ews} data-status={EWS_LEVELS[live.level].status} aria-live="polite">
        <div className={s.ewsScore} aria-hidden="true"><b>{live.score}</b><small>EWS</small></div>
        <div className={s.ewsBody}>
          <strong>คะแนนเตือนล่วงหน้า (คำนวณอัตโนมัติ): {live.score} — {live.label}</strong>
          <p>{EWS_LEVELS[live.level].action}</p>
        </div>
      </div>

      {tried && (errors.length > 0 || filled === 0) && (
        <p className={s.formError} role="alert">
          <OctagonAlert size={15} aria-hidden="true" />
          {filled === 0 ? "กรุณากรอกสัญญาณชีพอย่างน้อย 1 รายการ" : `กรุณาตรวจสอบ: ${errors.map(e => e.label).join(", ")}`}
        </p>
      )}
      <div className={s.formActions}>
        {onCancel && <button type="button" className={s.btn} onClick={onCancel}>ยกเลิก</button>}
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>{submitLabel}</button>
      </div>
    </form>
  );
}

export default VitalSignsPanel;
