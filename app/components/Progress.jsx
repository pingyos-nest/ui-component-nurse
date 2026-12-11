"use client";

import { useId } from "react";
import { Disc3 } from "lucide-react";
import s from "./Progress.module.css";

const TONES = { primary: "#ff7f50", secondary: "#7f5d99", blue: "#7f5d99", green: "#16a34a", amber: "#d97706", red: "#e11d48", violet: "#7c3aed", neutral: "#18181b" };
const color = tone => TONES[tone] || tone || TONES.blue;
const pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100));

/**
 * <ProgressBar value={40} max={100} label="อัปโหลด" showValue tone="blue|green|…|#hex" size="sm|md|lg"
 *              indeterminate striped animated segments={[{ value, tone, label }]} />
 */
export function ProgressBar({ value = 0, max = 100, label, showValue, valueText, tone = "blue", size = "md", indeterminate, striped, animated, segments, className = "", style }) {
  const id = useId();
  const p = pct(value, max);
  const text = valueText ?? `${Math.round(p)}%`;
  return (
    <div className={`${s.barWrap} ${className}`} style={style}>
      {(label || showValue) && (
        <div className={s.barHead}>
          {label && <span id={`${id}-l`}>{label}</span>}
          {showValue && !indeterminate && <b>{text}</b>}
        </div>
      )}
      <div className={`${s.track} ${s[size]}`} role="progressbar" aria-labelledby={label ? `${id}-l` : undefined} aria-label={label ? undefined : "ความคืบหน้า"}
        aria-valuemin={0} aria-valuemax={max} aria-valuenow={indeterminate ? undefined : value} aria-valuetext={indeterminate ? "กำลังดำเนินการ" : text}>
        {segments ? segments.map((seg, i) => (
          <span key={i} className={s.fill} style={{ width: `${pct(seg.value, max)}%`, background: color(seg.tone), borderRadius: 0 }} title={undefined} />
        )) : (
          <span className={`${s.fill} ${indeterminate ? s.indeterminate : ""} ${striped ? s.striped : ""} ${animated ? s.animated : ""}`}
            style={{ width: indeterminate ? undefined : `${p}%`, background: striped ? undefined : color(tone), "--c": color(tone) }} />
        )}
      </div>
      {segments && (
        <ul className={s.legend}>
          {segments.map((seg, i) => <li key={i}><i style={{ background: color(seg.tone) }} />{seg.label}<b>{seg.value}</b></li>)}
        </ul>
      )}
    </div>
  );
}

/**
 * <ProgressRing value={75} size={120} thickness={10} tone label="ของเป้าหมาย" indeterminate>{optional center}</ProgressRing>
 */
export function ProgressRing({ value = 0, max = 100, size = 96, thickness = 8, tone = "blue", label, indeterminate, children, showValue = true }) {
  const r = (size - thickness) / 2, c = 2 * Math.PI * r, p = pct(value, max);
  return (
    <div className={s.ring} style={{ width: size, height: size }} role="progressbar" aria-valuemin={0} aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value} aria-label={typeof label === "string" ? label : "ความคืบหน้า"}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={indeterminate ? s.spinSvg : undefined}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-soft)" strokeWidth={thickness} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color(tone)} strokeWidth={thickness} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={indeterminate ? c * 0.72 : c * (1 - p / 100)} className={s.ringValue}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {!indeterminate && (children || showValue || label) && (
        <div className={s.ringCenter}>
          {children ?? (<>{showValue && <strong style={{ fontSize: size * 0.2 }}>{Math.round(p)}%</strong>}{label && <small>{label}</small>}</>)}
        </div>
      )}
    </div>
  );
}

/** <Spinner size={20} tone="blue" label="กำลังโหลด" /> */
export function Spinner({ size = 20, tone = "neutral", label = "กำลังโหลด" }) {
  return <span className={s.spinner} role="status" aria-label={label} style={{ width: size, height: size, borderTopColor: color(tone) }} />;
}

/** <Steps current={1} steps={["ส่งคำขอ","ตรวจสอบ","อนุมัติ"]} /> — segmented step progress */
export function Steps({ steps, current = 0, tone = "blue" }) {
  return (
    <ol className={s.steps} aria-label={`ขั้นตอนที่ ${current + 1} จาก ${steps.length}`}>
      {steps.map((st, i) => (
        <li key={st} data-state={i < current ? "done" : i === current ? "current" : "todo"} style={{ "--c": color(tone) }} aria-current={i === current ? "step" : undefined}>
          <span className={s.stepBar} /><span className={s.stepLabel}>{st}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Skeleton ---------------- */

/** <Skeleton width height radius circle /> — base block with shimmer */
export function Skeleton({ width = "100%", height = 14, radius = 8, circle, className = "", style }) {
  return <span className={`${s.sk} ${className}`} aria-hidden="true"
    style={{ width: circle ? height : width, height, borderRadius: circle ? "50%" : radius, ...style }} />;
}

/** Multiple text lines; the last one is shorter */
export function SkeletonText({ lines = 3, gap = 10 }) {
  return (
    <span className={s.skStack} style={{ gap }} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} width={i === lines - 1 ? "60%" : "100%"} />)}
    </span>
  );
}

/** Ready-made placeholders: "card" | "list" | "table" | "stat" */
export function SkeletonPreset({ type = "card", rows = 4, label = "กำลังโหลดข้อมูล" }) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className={s.preset}>
      {type === "stat" && (
        <div className={s.skRow}><Skeleton circle height={44} /><span className={s.skStack} style={{ flex: 1, gap: 8 }}><Skeleton width="50%" height={12} /><Skeleton width="35%" height={24} /></span></div>
      )}
      {type === "card" && (<>
        <SkeletonLogo height={140} />
        <Skeleton width="70%" height={18} />
        <SkeletonText lines={2} />
        <div className={s.skRow}><Skeleton circle height={28} /><Skeleton width={90} height={12} /><Skeleton width={70} height={28} radius={99} style={{ marginInlineStart: "auto" }} /></div>
      </>)}
      {type === "list" && Array.from({ length: rows }, (_, i) => (
        <div key={i} className={s.skRow}><Skeleton circle height={40} /><span className={s.skStack} style={{ flex: 1, gap: 8 }}><Skeleton width={`${55 - (i % 3) * 10}%`} height={13} /><Skeleton width="30%" height={11} /></span><Skeleton width={64} height={24} radius={99} /></div>
      ))}
      {type === "table" && (<>
        <div className={s.skRow}>{[12, 30, 18, 20, 14].map((w, i) => <Skeleton key={i} width={`${w}%`} height={11} />)}</div>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className={`${s.skRow} ${s.skTableRow}`}>{[12, 30, 18, 20, 14].map((w, j) => <Skeleton key={j} width={`${w - (i + j) % 3 * 3}%`} height={13} />)}</div>
        ))}
      </>)}
      <span className={s.srOnly}>{label}</span>
    </div>
  );
}

/* ---------------- Branded loaders ---------------- */

/** Default brand mark — same as the sidebar logo. Pass your own via the `logo` prop (ReactNode or image URL). */
function Mark({ logo, size }) {
  if (typeof logo === "string") return <img src={logo} alt="" width={size} height={size} className={s.logoImg} />;
  return logo ?? <span className={s.logoMark} style={{ width: size, height: size }}><Disc3 size={size * 0.5} /></span>;
}

/**
 * Logo with a ring around it.
 * <LogoLoader /> spins (unknown duration) · <LogoLoader value={60} /> shows real progress around the logo
 * props: logo (ReactNode | image URL), size, tone, value, label, pulse
 */
export function LogoLoader({ logo, size = 72, tone = "primary", value, label, pulse = true }) {
  const indeterminate = value == null;
  const ring = size + 20;
  return (
    <div className={s.logoLoader} role="progressbar" aria-label={label || "กำลังโหลด"} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(value)}>
      <div className={s.logoStage} style={{ width: ring, height: ring }}>
        <span className={s.ringLayer} aria-hidden="true"><ProgressRing value={value ?? 0} indeterminate={indeterminate} size={ring} thickness={4} tone={tone} showValue={false} /></span>
        <span className={`${s.logoCenter} ${pulse ? s.pulseLogo : ""}`}><Mark logo={logo} size={size} /></span>
      </div>
      {(label || !indeterminate) && (
        <div className={s.logoText}>
          {label && <span>{label}</span>}
          {!indeterminate && <b>{Math.round(value)}%</b>}
        </div>
      )}
    </div>
  );
}

/**
 * Full-screen splash: logo + name + bar + message. Use while the app boots or checks the session.
 * <LoadingScreen title="New Project" message="กำลังตรวจสอบสิทธิ์…" value? overlay? />
 */
export function LoadingScreen({ logo, title = "New Project", message = "กำลังโหลด…", value, overlay = false }) {
  return (
    <div className={`${s.screen} ${overlay ? s.overlay : ""}`} role="status" aria-live="polite" aria-busy="true">
      <div className={s.screenInner}>
        <span className={s.pulseLogo}><Mark logo={logo} size={64} /></span>
        <strong className={s.screenTitle}>{title}</strong>
        <ProgressBar size="sm" tone="primary" value={value ?? 0} indeterminate={value == null} style={{ width: 200 }} />
        <span className={s.screenMsg}>{message}</span>
      </div>
    </div>
  );
}

/** Skeleton with a faint logo in the middle — for image/card placeholders. */
export function SkeletonLogo({ height = 160, radius = 14, logo }) {
  return (
    <span className={s.skLogo} style={{ height, borderRadius: radius }} aria-hidden="true">
      <span className={s.skLogoMark}><Mark logo={logo} size={Math.min(56, height * 0.35)} /></span>
    </span>
  );
}
