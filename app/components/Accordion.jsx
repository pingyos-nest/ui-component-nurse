"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import s from "./Accordion.module.css";

/**
 * <Accordion items={[{ id, title, description?, icon?, badge?, disabled?, content }]}
 *            type="single|multiple" collapsible defaultValue value onChange variant="separated|bordered|flush" />
 * - single: one panel open at a time (value: id | null) · multiple: value is an array of ids
 * - Keyboard: ↑ ↓ Home End move between headers; Enter/Space toggles
 * - Smooth height animation (CSS grid rows), content stays mounted for find-in-page
 */
export default function Accordion({ items, type = "single", collapsible = true, defaultValue, value, onChange, variant = "separated", className = "" }) {
  const uid = useId();
  const root = useRef(null);
  const [inner, setInner] = useState(defaultValue ?? (type === "multiple" ? [] : null));
  const cur = value !== undefined ? value : inner;
  const isOpen = id => (type === "multiple" ? cur.includes(id) : cur === id);

  function set(next) { if (value === undefined) setInner(next); onChange?.(next); }
  function toggle(id) {
    if (type === "multiple") set(isOpen(id) ? cur.filter(x => x !== id) : [...cur, id]);
    else set(isOpen(id) ? (collapsible ? null : id) : id);
  }
  function onKey(e) {
    const heads = [...root.current.querySelectorAll(`[data-acc="${uid}"]:not(:disabled)`)];
    const i = heads.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: heads.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    heads[(next + heads.length) % heads.length].focus();
  }

  return (
    <div ref={root} className={`${s.acc} ${s[variant]} ${className}`} onKeyDown={onKey}>
      {items.map(({ id, title, description, icon: I, badge, disabled, content }) => {
        const open = isOpen(id);
        return (
          <div key={id} className={s.item} data-open={open || undefined} data-disabled={disabled || undefined}>
            <h3 className={s.heading}>
              <button type="button" id={`${uid}-h-${id}`} data-acc={uid} className={s.trigger} disabled={disabled}
                aria-expanded={open} aria-controls={`${uid}-p-${id}`} onClick={() => toggle(id)}>
                {I && <span className={s.icon} aria-hidden="true"><I size={18} /></span>}
                <span className={s.titles}>
                  <span className={s.title}>{title}</span>
                  {description && <span className={s.desc}>{description}</span>}
                </span>
                {badge != null && (typeof badge === "object" ? badge : <span className={s.badge}>{badge}</span>)}
                <ChevronDown size={18} className={s.chev} aria-hidden="true" />
              </button>
            </h3>
            <div id={`${uid}-p-${id}`} role="region" aria-labelledby={`${uid}-h-${id}`} className={s.panel} inert={!open || undefined}>
              <div className={s.clip}><div className={s.body}>{content}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
