"use client";

import { useState } from "react";
import { AlertTriangle, CircleCheck, CircleX, Info, X } from "lucide-react";
import s from "./Alert.module.css";

const ICONS = { info: Info, success: CircleCheck, warning: AlertTriangle, error: CircleX, neutral: Info };

/**
 * <Alert tone="info|success|warning|error|neutral" variant="soft|outline|solid|banner"
 *        title description? icon?(false to hide) actions? dismissible? onDismiss? />
 */
export function Alert({ tone = "info", variant = "soft", title, children, icon, actions, dismissible, onDismiss, className = "" }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const I = ICONS[tone];
  const urgent = tone === "error" || tone === "warning";
  return (
    <div className={`${s.alert} ${s[variant]} ${className}`} data-tone={tone} role={urgent ? "alert" : "status"}>
      {icon !== false && <span className={s.icon} aria-hidden="true">{icon || <I size={20} />}</span>}
      <div className={s.body}>
        {title && <strong className={s.title}>{title}</strong>}
        {children && <div className={s.desc}>{children}</div>}
        {actions && <div className={s.actions}>{actions}</div>}
      </div>
      {dismissible && (
        <button type="button" className={s.close} aria-label="ปิดข้อความ" onClick={() => { setOpen(false); onDismiss?.(); }}><X size={16} /></button>
      )}
    </div>
  );
}

/**
 * <Badge tone="neutral|blue|green|amber|red|violet" variant="soft|solid|outline" size="sm|md" dot? pulse? icon? onRemove? />
 */
export function Badge({ tone = "neutral", variant = "soft", size = "md", dot, pulse, icon, onRemove, children, className = "", style }) {
  return (
    <span className={`${s.badge} ${s[`b_${variant}`]} ${size === "sm" ? s.bsm : ""} ${className}`} data-tone={tone} style={style}>
      {dot && <span className={`${s.dot} ${pulse ? s.pulse : ""}`} aria-hidden="true" />}
      {icon}
      {children}
      {onRemove && <button type="button" className={s.remove} aria-label={`เอา ${typeof children === "string" ? children : ""} ออก`} onClick={onRemove}><X size={12} /></button>}
    </span>
  );
}

/** Count bubble on top of an icon/button: <CountBadge count={3} max={99}><button/></CountBadge> */
export function CountBadge({ count, max = 99, dot, tone = "red", children, label }) {
  const show = dot || count > 0;
  return (
    <span className={s.countWrap}>
      {children}
      {show && (
        <span className={`${s.count} ${dot ? s.countDot : ""}`} data-tone={tone} aria-label={label || (dot ? "มีรายการใหม่" : `${count} รายการใหม่`)}>
          {!dot && (count > max ? `${max}+` : count)}
        </span>
      )}
    </span>
  );
}

/** Online / status indicator */
export function StatusDot({ status = "online", label }) {
  const map = { online: ["ออนไลน์", "green"], busy: ["ไม่ว่าง", "red"], away: ["ไม่อยู่", "amber"], offline: ["ออฟไลน์", "neutral"] };
  const [l, tone] = map[status];
  return <Badge tone={tone} variant="soft" dot pulse={status === "online"}>{label || l}</Badge>;
}

/** Map a hex accent color used in page data to the closest Badge tone. */
const HEX_TONE = { "#7f5d99": "blue", "#6d4d87": "blue", "#e11d48": "red", "#be123c": "red", "#16a34a": "green", "#15803d": "green", "#f59e0b": "amber", "#d97706": "amber", "#b45309": "amber", "#7c3aed": "violet", "#6d28d9": "violet" };
export const toneOf = hex => HEX_TONE[String(hex).toLowerCase()] || "neutral";
