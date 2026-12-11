"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import s from "./Card.module.css";

/**
 * <Card variant="default|outline|elevated|soft" padding="none|sm|md|lg" onClick? href? as="section"
 *       selected? className>…</Card>
 * Becomes interactive (hover lift, focus ring) when onClick or href is given:
 * href renders next/link, onClick renders a <button>-like element with keyboard support.
 */
export function Card({ variant = "default", padding = "md", onClick, href, as: As = "div", selected, className = "", children, ...rest }) {
  const interactive = !!(onClick || href);
  const cls = `${s.card} ${s[variant] || ""} ${s[`p_${padding}`] || ""} ${interactive ? s.interactive : ""} ${className}`;
  const data = { "data-selected": selected || undefined };
  if (href) return <Link href={href} className={cls} {...data} {...rest}>{children}</Link>;
  if (onClick) {
    return (
      <div role="button" tabIndex={0} className={cls} aria-pressed={selected === undefined ? undefined : !!selected} {...data} onClick={onClick}
        onKeyDown={e => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(e); } }} {...rest}>
        {children}
      </div>
    );
  }
  return <As className={cls} {...data} {...rest}>{children}</As>;
}

/** <CardHeader title="…" description? icon? actions? as="h2" /> */
export function CardHeader({ title, description, icon, actions, as: H = "h2", className = "", children }) {
  return (
    <header className={`${s.header} ${className}`}>
      {icon && <span className={s.icon} aria-hidden="true">{icon}</span>}
      <div className={s.titles}>
        {title && <H className={s.title}>{title}</H>}
        {description && <p className={s.desc}>{description}</p>}
        {children}
      </div>
      {actions && <div className={s.actions}>{actions}</div>}
    </header>
  );
}

/** <CardBody>…</CardBody> */
export function CardBody({ className = "", children, ...rest }) {
  return <div className={`${s.body} ${className}`} {...rest}>{children}</div>;
}

/** <CardFooter align="start|end|between">…</CardFooter> */
export function CardFooter({ align = "end", className = "", children, ...rest }) {
  return <footer className={`${s.footer} ${className}`} data-align={align} {...rest}>{children}</footer>;
}

/**
 * <StatCard label="ผู้ป่วยในวอร์ด" value={28} unit="ราย" icon={<BedDouble/>}
 *           delta="+3" deltaTone="up|down|neutral" (auto from sign) deltaLabel="จากเมื่อวาน"
 *           invert? (down = good, e.g. infection rate) variant? onClick? href? />
 */
export function StatCard({ label, value, unit, delta, deltaTone, deltaLabel, invert, icon, variant = "default", className = "", ...rest }) {
  const str = delta == null ? "" : String(delta);
  const dir = deltaTone || (/^\s*[-−]/.test(str) ? "down" : /^\s*\+/.test(str) || Number(str) > 0 ? "up" : "neutral");
  const good = dir === "neutral" ? "neutral" : (dir === "up") !== !!invert ? "good" : "bad";
  const Arrow = dir === "up" ? ArrowUpRight : dir === "down" ? ArrowDownRight : Minus;
  const srDir = dir === "up" ? "เพิ่มขึ้น" : dir === "down" ? "ลดลง" : "คงที่";
  return (
    <Card variant={variant} className={`${s.stat} ${className}`} {...rest}>
      <div className={s.statTop}>
        <span className={s.statLabel}>{label}</span>
        {icon && <span className={s.statIcon} aria-hidden="true">{icon}</span>}
      </div>
      <div className={s.statValue}>
        <strong>{value}</strong>{unit && <span className={s.unit}>{unit}</span>}
      </div>
      {delta != null && (
        <div className={s.deltaRow}>
          <span className={s.delta} data-tone={good}>
            <Arrow size={14} aria-hidden="true" /><span className={s.sr}>{srDir} </span>{str}
          </span>
          {deltaLabel && <span className={s.deltaLabel}>{deltaLabel}</span>}
        </div>
      )}
    </Card>
  );
}

export default Card;
