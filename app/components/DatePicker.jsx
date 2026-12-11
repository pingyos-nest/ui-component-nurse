"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import s from "./DatePicker.module.css";

export const TH_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const TH_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const DAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

const pad = n => String(n).padStart(2, "0");
export const toISO = d => d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "";
export const fromISO = v => { if (!v) return null; const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
export const formatThai = (v, short = false) => { const d = fromISO(v); return d ? `${d.getDate()} ${(short ? TH_SHORT : TH_MONTHS)[d.getMonth()]} ${d.getFullYear() + 543}` : ""; };
const same = (a, b) => a && b && toISO(a) === toISO(b);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * Thai date picker (Buddhist-era years).
 * Single:  <DatePicker value="2026-12-09" onChange={iso => …} />
 * Range:   <DatePicker range value={{ start, end }} onChange={({ start, end }) => …} />
 * Props:   label, min, max (ISO), disabledDays (array of weekday numbers 0–6), placeholder, error, hint, required, name
 */
export default function DatePicker({ value, onChange, range = false, label, min, max, disabledDays = [], placeholder = "เลือกวันที่", error, hint, required, name, clearable = true }) {
  const id = useId();
  const root = useRef(null);
  const grid = useRef(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("days");
  const start = fromISO(range ? value?.start : value);
  const end = range ? fromISO(value?.end) : null;
  const [focus, setFocus] = useState(() => start || new Date());
  const [hover, setHover] = useState(null);
  const [pos, setPos] = useState(null);
  const minD = fromISO(min), maxD = fromISO(max);

  useEffect(() => {
    if (!open) return;
    const close = e => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  useEffect(() => { if (open && view === "days") grid.current?.querySelector('[tabindex="0"]')?.focus(); }, [open, focus, view]);

  const disabled = d => (minD && d < minD) || (maxD && d > maxD) || disabledDays.includes(d.getDay());
  const y = focus.getFullYear(), m = focus.getMonth();
  const first = new Date(y, m, 1).getDay();
  const cells = Array.from({ length: 42 }, (_, i) => new Date(y, m, i - first + 1));

  function place() {
    const r = root.current?.querySelector("[aria-haspopup]")?.parentElement.getBoundingClientRect();
    if (!r) return;
    const w = Math.min(308, window.innerWidth - 32), h = 400;
    const left = Math.max(16, Math.min(r.left, window.innerWidth - w - 16));
    const top = r.bottom + 6 + h > window.innerHeight && r.top > h ? r.top - h - 6 : r.bottom + 6;
    setPos({ top, left });
  }
  useEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open]);
  function openPicker() { setFocus(start || new Date()); setView("days"); setOpen(true); }
  function pick(d) {
    if (disabled(d)) return;
    if (!range) { onChange(toISO(d)); setOpen(false); return; }
    if (!start || end || d < start) onChange({ start: toISO(d), end: "" });
    else { onChange({ start: toISO(start), end: toISO(d) }); setOpen(false); }
  }
  function onKey(e) {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (moves[e.key]) { e.preventDefault(); setFocus(addDays(focus, moves[e.key])); }
    else if (e.key === "PageUp") { e.preventDefault(); setFocus(new Date(y, m - 1, Math.min(focus.getDate(), 28))); }
    else if (e.key === "PageDown") { e.preventDefault(); setFocus(new Date(y, m + 1, Math.min(focus.getDate(), 28))); }
    else if (e.key === "Home") { e.preventDefault(); setFocus(addDays(focus, -focus.getDay())); }
    else if (e.key === "End") { e.preventDefault(); setFocus(addDays(focus, 6 - focus.getDay())); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(focus); }
  }
  function onRootKey(e) { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); root.current.querySelector("button")?.focus(); } }

  const display = range
    ? (start ? `${formatThai(toISO(start), true)} – ${end ? formatThai(toISO(end), true) : "..."}` : "")
    : formatThai(toISO(start));
  const inRange = d => range && start && (end || hover) && d > start && d < (end || hover);
  const years = Array.from({ length: 12 }, (_, i) => y - 6 + i);

  return (
    <div className={s.root} ref={root} onKeyDown={onRootKey}>
      {label && <label className={s.label} htmlFor={id}>{label}{required && <b aria-hidden="true"> *</b>}</label>}
      <div className={s.control} data-invalid={!!error || undefined} data-open={open || undefined}>
        <button type="button" id={id} className={s.trigger} onClick={() => open ? setOpen(false) : openPicker()}
          aria-haspopup="dialog" aria-expanded={open} aria-invalid={!!error || undefined} aria-required={required || undefined} aria-describedby={error || hint ? `${id}-msg` : undefined}>
          <CalendarDays size={18} />
          <span className={display ? "" : s.placeholder}>{display || placeholder}</span>
        </button>
        {clearable && display && (
          <button type="button" className={s.clear} aria-label="ล้างวันที่" onClick={() => onChange(range ? { start: "", end: "" } : "")}><X size={16} /></button>
        )}
      </div>
      {name && <input type="hidden" name={name} value={range ? `${value?.start || ""}/${value?.end || ""}` : value || ""} />}
      {error ? <small id={`${id}-msg`} className={s.error} role="alert">{error}</small> : hint && <small id={`${id}-msg`} className={s.hint}>{hint}</small>}

      {open && (
        <div className={s.pop} role="dialog" aria-label={label || "เลือกวันที่"} style={pos ? { position: "fixed", top: pos.top, left: pos.left, right: "auto" } : { visibility: "hidden" }}>
          <header className={s.head}>
            <button type="button" className={s.nav} aria-label="ก่อนหน้า" onClick={() => setFocus(view === "years" ? new Date(y - 12, m, 1) : new Date(y, m - 1, 1))}><ChevronLeft size={18} /></button>
            <span className={s.titleBtns}>
              <button type="button" aria-pressed={view === "months"} onClick={() => setView(view === "months" ? "days" : "months")}>{TH_MONTHS[m]}</button>
              <button type="button" aria-pressed={view === "years"} onClick={() => setView(view === "years" ? "days" : "years")}>{y + 543}</button>
            </span>
            <button type="button" className={s.nav} aria-label="ถัดไป" onClick={() => setFocus(view === "years" ? new Date(y + 12, m, 1) : new Date(y, m + 1, 1))}><ChevronRight size={18} /></button>
          </header>

          {view === "days" && (<>
            <div className={s.week}>{DAYS.map(d => <span key={d}>{d}</span>)}</div>
            <div className={s.grid} role="grid" ref={grid} onKeyDown={onKey} onMouseLeave={() => setHover(null)}>
              {cells.map(d => {
                const sel = same(d, start) || same(d, end);
                return (
                  <button type="button" key={toISO(d)} role="gridcell" tabIndex={same(d, focus) ? 0 : -1}
                    className={[s.day, d.getMonth() !== m && s.out, same(d, new Date()) && s.today, sel && s.sel, inRange(d) && s.mid,
                      range && same(d, start) && (end || hover) && s.rs, range && (same(d, end) || (!end && same(d, hover) && start && d > start)) && s.re].filter(Boolean).join(" ")}
                    disabled={disabled(d)} aria-selected={sel || undefined} aria-label={formatThai(toISO(d))}
                    onClick={() => pick(d)} onMouseEnter={() => range && setHover(d)} onFocus={() => setFocus(d)}>
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          </>)}
          {view === "months" && (
            <div className={s.pickGrid}>{TH_SHORT.map((l, i) => (
              <button type="button" key={l} aria-pressed={i === m} onClick={() => { setFocus(new Date(y, i, 1)); setView("days"); }}>{l}</button>
            ))}</div>
          )}
          {view === "years" && (
            <div className={s.pickGrid}>{years.map(yr => (
              <button type="button" key={yr} aria-pressed={yr === y} onClick={() => { setFocus(new Date(yr, m, 1)); setView("months"); }}>{yr + 543}</button>
            ))}</div>
          )}

          <footer className={s.foot}>
            <button type="button" onClick={() => { const t = new Date(); if (!disabled(t)) pick(t); else setFocus(t); setView("days"); }}>วันนี้</button>
            {range && start && !end && <span>เลือกวันสิ้นสุด</span>}
            <button type="button" onClick={() => setOpen(false)}>ปิด</button>
          </footer>
        </div>
      )}
    </div>
  );
}
