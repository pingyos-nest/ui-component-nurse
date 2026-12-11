"use client";

import { BedDouble, CalendarDays, ShieldAlert, ShieldCheck, Stethoscope, TriangleAlert } from "lucide-react";
import { initials } from "../page-head";
import s from "./PatientCard.module.css";

export const RISK_LEVELS = {
  low: { label: "เสี่ยงต่ำ", tone: "success" },
  medium: { label: "เสี่ยงปานกลาง", tone: "warning" },
  high: { label: "เสี่ยงสูง", tone: "danger" },
  critical: { label: "วิกฤต", tone: "critical" },
};

const SEX = { M: "ชาย", F: "หญิง", male: "ชาย", female: "หญิง" };

/* Known tag keywords → tone. Anything else falls back to neutral. */
const TAG_TONES = [
  [/npo|งดน้ำ/i, "warning"],
  [/fall|พลัดตก/i, "danger"],
  [/isolat|แยก/i, "info"],
  [/dnr/i, "neutral-strong"],
];
const tagTone = t => TAG_TONES.find(([re]) => re.test(t))?.[1] || "neutral";

/**
 * <AllergyBanner allergies={["Penicillin", "Sulfa"]} compact? />
 * Prominent danger-tone allergy strip. Empty list renders a neutral "ไม่มีประวัติแพ้ยา" note.
 */
export function AllergyBanner({ allergies = [], compact, className = "" }) {
  const has = allergies.length > 0;
  return (
    <div className={`${s.allergy} ${has ? s.allergyOn : s.allergyNone} ${compact ? s.allergyCompact : ""} ${className}`}
      role={has ? "note" : undefined} aria-label={has ? `แพ้ยา: ${allergies.join(", ")}` : "ไม่มีประวัติแพ้ยา"}>
      {has ? <ShieldAlert size={compact ? 14 : 16} aria-hidden="true" /> : <ShieldCheck size={compact ? 14 : 16} aria-hidden="true" />}
      {has ? (
        <span><strong>แพ้ยา:</strong> {allergies.join(", ")}</span>
      ) : <span>ไม่มีประวัติแพ้ยา</span>}
    </div>
  );
}

/**
 * <PatientCard
 *   name="สมชาย ใจดี" hn="HN-650123" bed="12" ward="อายุรกรรมชาย 5" age={68} sex="M|F"
 *   diagnosis="Pneumonia" risk="low|medium|high|critical" allergies={["Penicillin"]}
 *   tags={["NPO", "Fall risk", "Isolation"]} doctor="นพ.วิชัย" admitDate="9 ธ.ค. 2569"
 *   compact? onClick?  // onClick makes the whole card a keyboard-accessible button
 *   selected? actions?  // actions (buttons) render only when the card is not interactive (no nested controls) />
 */
export default function PatientCard({
  name, hn, bed, ward, age, sex, diagnosis, risk = "low", allergies = [], tags = [],
  doctor, admitDate, compact, onClick, selected, actions, className = "",
}) {
  const r = RISK_LEVELS[risk] || RISK_LEVELS.low;
  const interactive = typeof onClick === "function";
  const onKeyDown = e => {
    if (!interactive) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(e); }
  };
  const meta = [age != null && `${age} ปี`, SEX[sex] || sex].filter(Boolean).join(" • ");

  return (
    <article
      className={`${s.card} ${compact ? s.compact : ""} ${interactive ? s.interactive : ""} ${className}`}
      data-risk={risk}
      aria-label={`ผู้ป่วย ${name}${bed ? ` เตียง ${bed}` : ""} ${r.label}${allergies.length ? ` แพ้ยา ${allergies.join(", ")}` : ""}`}
      {...(interactive ? { role: "button", tabIndex: 0, onClick, onKeyDown, "aria-pressed": selected ? true : undefined } : {})}
    >
      <div className={s.head}>
        <span className={s.avatar} aria-hidden="true">{initials(name || "?")}</span>
        <div className={s.who}>
          <h3 className={s.name}>{name}</h3>
          <p className={s.sub}>
            <span className={s.hn}>{hn}</span>
            {meta && <span>{meta}</span>}
          </p>
        </div>
        <span className={s.risk} data-tone={r.tone}>
          {(risk === "high" || risk === "critical") && <TriangleAlert size={12} aria-hidden="true" />}
          {r.label}
        </span>
      </div>

      {(bed || ward) && (
        <p className={s.bed}>
          <BedDouble size={15} aria-hidden="true" />
          {bed && <strong>เตียง {bed}</strong>}
          {ward && <span>{ward}</span>}
        </p>
      )}

      {diagnosis && !compact && <p className={s.dx}><span className={s.label}>วินิจฉัย</span>{diagnosis}</p>}

      <AllergyBanner allergies={allergies} compact={compact} />

      {tags.length > 0 && (
        <ul className={s.tags} aria-label="ข้อควรระวัง">
          {tags.map(t => <li key={t} className={s.tag} data-tone={tagTone(t)}>{t}</li>)}
        </ul>
      )}

      {!compact && (doctor || admitDate) && (
        <dl className={s.foot}>
          {doctor && <div><dt><Stethoscope size={13} aria-hidden="true" /><span className={s.sr}>แพทย์เจ้าของไข้</span></dt><dd>{doctor}</dd></div>}
          {admitDate && <div><dt><CalendarDays size={13} aria-hidden="true" /><span className={s.sr}>วันที่รับไว้</span></dt><dd>Admit {admitDate}</dd></div>}
        </dl>
      )}
      {actions && !interactive && <div className={s.actions}>{actions}</div>}
    </article>
  );
}
