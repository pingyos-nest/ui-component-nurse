"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import s from "./Select.module.css";

/* Floating panel position (fixed) — escapes overflow:hidden parents and modals. */
function useFloating(open, anchor, { width = "anchor", height = 320, align = "start" } = {}) {
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    if (!open) return setPos(null);
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const w = width === "anchor" ? r.width : Math.max(width, align === "end" ? 0 : 0);
      const vw = window.innerWidth, vh = window.innerHeight;
      let left = align === "end" ? r.right - w : r.left;
      left = Math.max(8, Math.min(left, vw - w - 8));
      const below = vh - r.bottom, up = below < Math.min(height, 240) && r.top > below;
      setPos({ left, width: w, ...(up ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }), maxHeight: Math.max(160, (up ? r.top : below) - 16) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, anchor, width, height, align]);
  return pos;
}

function useOutside(open, refs, onClose) {
  useEffect(() => {
    if (!open) return;
    const h = e => { if (!refs.some(r => r.current?.contains(e.target))) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, refs, onClose]);
}

const norm = o => typeof o === "string" ? { value: o, label: o } : o;

/**
 * <Select label options value onChange />
 * options: ["A","B"] | [{ value, label, description?, icon?, disabled?, group? }]
 * value/onChange (controlled) or defaultValue (uncontrolled — use with name for plain forms)
 * props: multiple, searchable, clearable, placeholder, error, hint, required, disabled, name, maxShown (chips), emptyText
 */
export default function Select({ label, options, value: valueProp, defaultValue, onChange: onChangeProp, multiple = false, searchable = false, clearable = false, placeholder = "เลือก...", error, hint, required, disabled, name, maxShown = 3, emptyText = "ไม่พบตัวเลือก", size }) {
  const id = useId();
  const btn = useRef(null), panel = useRef(null), search = useRef(null), list = useRef(null);
  const [inner, setInner] = useState(defaultValue ?? (multiple ? [] : ""));
  const value = valueProp !== undefined ? valueProp : inner;
  const onChange = v => { if (valueProp === undefined) setInner(v); onChangeProp?.(v); };
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const opts = useMemo(() => options.map(norm), [options]);
  const selected = multiple ? (value || []) : value == null || value === "" ? [] : [value];
  const isSel = v => selected.includes(v);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? opts.filter(o => `${o.label} ${o.description || ""}`.toLowerCase().includes(t)) : opts;
  }, [opts, q]);
  const enabled = filtered.filter(o => !o.disabled);
  const pos = useFloating(open, btn);
  const oid = v => `${id}-o-${String(v).replace(/\s+/g, "_")}`;
  const close = () => { setOpen(false); setQ(""); };
  useOutside(open, [btn, panel], close);

  useEffect(() => {
    if (!open) return;
    const i = enabled.findIndex(o => isSel(o.value));
    setActive(Math.max(0, i));
    (searchable ? search.current : list.current)?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => { list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  function choose(o) {
    if (!o || o.disabled) return;
    if (multiple) onChange(isSel(o.value) ? selected.filter(v => v !== o.value) : [...selected, o.value]);
    else { onChange(o.value); close(); btn.current?.focus(); }
  }
  function onKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => Math.min(a + 1, enabled.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(enabled.length - 1); }
    else if (e.key === "Enter" || (e.key === " " && !searchable)) { e.preventDefault(); choose(enabled[active]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); btn.current?.focus(); }
    else if (e.key === "Tab") close();
  }
  function onBtnKey(e) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); }
    else if (e.key === "Backspace" && multiple && selected.length) onChange(selected.slice(0, -1));
  }

  const chosen = opts.filter(o => isSel(o.value));
  const groups = [...new Set(filtered.map(o => o.group || ""))];
  let idx = -1;

  return (
    <div className={s.root}>
      {label && <label className={s.label} htmlFor={id}>{label}{required && <b aria-hidden="true"> *</b>}</label>}
      <div className={`${s.control} ${size === "sm" ? s.sm : ""}`} data-open={open || undefined} data-invalid={!!error || undefined} data-disabled={disabled || undefined}>
        <button ref={btn} id={id} type="button" className={s.trigger} disabled={disabled}
          aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-l`} aria-invalid={!!error || undefined} aria-required={required || undefined} aria-describedby={error || hint ? `${id}-msg` : undefined}
          onClick={() => (open ? close() : setOpen(true))} onKeyDown={onBtnKey}>
          {!chosen.length && <span className={s.placeholder}>{placeholder}</span>}
          {!multiple && chosen[0] && <span className={s.value}>{chosen[0].icon}{chosen[0].label}</span>}
          {multiple && chosen.length > 0 && (
            <span className={s.chips}>
              {chosen.slice(0, maxShown).map(o => (
                <span key={o.value} className={s.chip}>{o.label}
                  <span role="button" tabIndex={-1} aria-label={`เอา ${o.label} ออก`} onClick={e => { e.stopPropagation(); choose(o); }}><X size={12} /></span>
                </span>
              ))}
              {chosen.length > maxShown && <span className={s.more}>+{chosen.length - maxShown}</span>}
            </span>
          )}
        </button>
        {clearable && chosen.length > 0 && !disabled && (
          <button type="button" className={s.clear} aria-label="ล้างค่า" onClick={() => onChange(multiple ? [] : "")}><X size={15} /></button>
        )}
        <ChevronDown size={18} className={s.chev} aria-hidden="true" />
      </div>
      {name && <input type="hidden" name={name} value={multiple ? selected.join(",") : selected[0] ?? ""} />}
      {error ? <small id={`${id}-msg`} className={s.error} role="alert">{error}</small> : hint && <small id={`${id}-msg`} className={s.hint}>{hint}</small>}

      {open && pos && (
        <div ref={panel} className={s.panel} style={{ position: "fixed", ...pos, maxHeight: undefined }} onKeyDown={onKey}>
          {searchable && (
            <label className={s.search}><Search size={16} />
              <input ref={search} value={q} onChange={e => setQ(e.target.value)} placeholder="พิมพ์เพื่อค้นหา..." aria-label="ค้นหาตัวเลือก"
                role="combobox" aria-expanded="true" aria-controls={`${id}-l`} aria-activedescendant={enabled[active] ? oid(enabled[active].value) : undefined} />
            </label>
          )}
          <ul ref={list} id={`${id}-l`} role="listbox" aria-multiselectable={multiple || undefined} tabIndex={searchable ? -1 : 0}
            aria-activedescendant={!searchable && enabled[active] ? oid(enabled[active].value) : undefined}
            className={s.list} style={{ maxHeight: Math.min(300, pos.maxHeight - (searchable ? 56 : 0)) }}>
            {groups.map(g => (
              <li key={g || "_"} role="presentation">
                {g && <div className={s.group}>{g}</div>}
                <ul role="group" aria-label={g || undefined} className={s.sub}>
                  {filtered.filter(o => (o.group || "") === g).map(o => {
                    const i = o.disabled ? -1 : ++idx;
                    const on = isSel(o.value);
                    return (
                      <li key={o.value} id={oid(o.value)} role="option" aria-selected={on} aria-disabled={o.disabled || undefined}
                        data-i={o.disabled ? undefined : i} data-active={i === active || undefined} className={s.option}
                        onMouseEnter={() => !o.disabled && setActive(i)} onMouseDown={e => e.preventDefault()} onClick={() => choose(o)}>
                        {multiple && <span className={s.box} data-on={on || undefined}>{on && <Check size={12} strokeWidth={3} />}</span>}
                        {o.icon && <span className={s.icon}>{o.icon}</span>}
                        <span className={s.text}><span>{o.label}</span>{o.description && <small>{o.description}</small>}</span>
                        {!multiple && on && <Check size={16} className={s.tick} />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
            {!filtered.length && <li className={s.empty}>{emptyText}</li>}
          </ul>
          {multiple && (
            <footer className={s.foot}>
              <span>เลือก {selected.length} รายการ</span>
              <button type="button" onClick={() => onChange([])}>ล้าง</button>
              <button type="button" onClick={() => onChange([...new Set([...selected, ...enabled.map(o => o.value)])])}>เลือกทั้งหมด</button>
            </footer>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Action menu
 * <DropdownMenu trigger={<button>…</button>} items={[{ label, icon?, onClick, shortcut?, danger?, disabled? } | "separator" | { heading }]} align="end" />
 */
export function DropdownMenu({ trigger, items, align = "end", width = 220, label = "เมนู" }) {
  const anchor = useRef(null), panel = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const pos = useFloating(open, anchor, { width, align });
  const actions = items.filter(i => typeof i === "object" && !i.heading && !i.disabled);
  useOutside(open, [anchor, panel], () => setOpen(false));
  useEffect(() => { if (open) { setActive(0); requestAnimationFrame(() => panel.current?.focus()); } }, [open]);

  function run(item) { setOpen(false); anchor.current?.querySelector("button")?.focus(); item.onClick?.(); }
  function onKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => (a + 1) % actions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => (a - 1 + actions.length) % actions.length); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); actions[active] && run(actions[active]); }
    else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); setOpen(false); anchor.current?.querySelector("button")?.focus(); }
  }

  let n = -1;
  return (
    <span ref={anchor} className={s.menuAnchor}
      onClick={() => setOpen(o => !o)}
      onKeyDown={e => { if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpen(true); } }}
      aria-haspopup="menu" aria-expanded={open}>
      {trigger}
      {open && pos && (
        <div ref={panel} role="menu" aria-label={label} tabIndex={-1} className={`${s.panel} ${s.menu}`} style={{ position: "fixed", ...pos, maxHeight: undefined }}
          onKeyDown={onKey} onClick={e => e.stopPropagation()}>
          {items.map((it, i) => {
            if (it === "separator") return <hr key={i} className={s.sep} />;
            if (it.heading) return <div key={i} className={s.group}>{it.heading}</div>;
            const k = it.disabled ? -1 : ++n;
            return (
              <button key={i} type="button" role="menuitem" tabIndex={-1} disabled={it.disabled}
                className={`${s.item} ${it.danger ? s.danger : ""}`} data-active={k === active || undefined}
                onMouseEnter={() => k >= 0 && setActive(k)} onClick={() => run(it)}>
                {it.icon && <span className={s.icon}>{it.icon}</span>}
                <span className={s.text}><span>{it.label}</span></span>
                {it.shortcut && <kbd>{it.shortcut}</kbd>}
              </button>
            );
          })}
        </div>
      )}
    </span>
  );
}
