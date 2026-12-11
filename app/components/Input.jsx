"use client";

import { forwardRef, useCallback, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Eye, EyeOff, Minus, Plus, X } from "lucide-react";
import s from "./Input.module.css";

/* controlled/uncontrolled helper */
function useValue(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const v = controlled ? value : inner;
  const set = useCallback((next, e) => { if (!controlled) setInner(next); onChange?.(next, e); }, [controlled, onChange]);
  return [v, set];
}

/** Shared label / hint / error wrapper. Exported for custom controls. */
export function Field({ id, label, hint, error, required, counter, className = "", children }) {
  return (
    <div className={`${s.field} ${className}`}>
      {(label || counter) && (
        <div className={s.labelRow}>
          {label && <label htmlFor={id} className={s.label}>{label}{required && <span className={s.req} aria-hidden="true"> *</span>}</label>}
          {counter}
        </div>
      )}
      {children}
      {error ? <p id={`${id}-err`} className={s.error} role="alert">{error}</p>
        : hint ? <p id={`${id}-hint`} className={s.hint}>{hint}</p> : null}
    </div>
  );
}
const describedBy = (id, hint, error, extra) => [error ? `${id}-err` : hint ? `${id}-hint` : null, extra].filter(Boolean).join(" ") || undefined;

/**
 * <Input label="ชื่อผู้ป่วย" hint? error? required? size="sm|md|lg" prefix={<Icon/>} suffix={<Icon/>|"mmHg"}
 *        clearable? value/defaultValue onChange={(value, event) => …} disabled? readOnly? …native input props />
 */
export const Input = forwardRef(function Input(
  { label, hint, error, required, size = "md", prefix, suffix, clearable, value, defaultValue = "", onChange, onClear, className = "", id: idProp, disabled, type = "text", inputClassName = "", "aria-describedby": ariaDesc, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp || auto;
  const inner = useRef(null);
  useImperativeHandle(ref, () => inner.current);
  const [v, setV] = useValue(value, defaultValue, onChange);
  const showClear = clearable && !disabled && !rest.readOnly && String(v ?? "").length > 0;

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className={`${s.box} ${s[size]}`} data-invalid={!!error || undefined} data-disabled={disabled || undefined}>
        {prefix && <span className={s.affix} aria-hidden={typeof prefix === "string" ? undefined : "true"}>{prefix}</span>}
        <input ref={inner} id={id} type={type} className={`${s.input} ${inputClassName}`} value={v ?? ""} disabled={disabled} required={required}
          aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error, ariaDesc)}
          onChange={e => setV(e.target.value, e)} {...rest} />
        {showClear && (
          <button type="button" className={s.iconBtn} aria-label="ล้างข้อความ" onClick={() => { setV("", null); onClear?.(); inner.current?.focus(); }}>
            <X size={15} />
          </button>
        )}
        {suffix && <span className={s.affix}>{suffix}</span>}
      </div>
    </Field>
  );
});

/**
 * <Textarea label="บันทึกทางการพยาบาล" rows={3} autoResize? maxLength={500} hint? error? required? value/defaultValue onChange />
 * maxLength shows a live "n/max" counter (announced politely near the limit).
 */
export const Textarea = forwardRef(function Textarea(
  { label, hint, error, required, autoResize, maxLength, rows = 3, value, defaultValue = "", onChange, className = "", id: idProp, disabled, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp || auto;
  const inner = useRef(null);
  useImperativeHandle(ref, () => inner.current);
  const [v, setV] = useValue(value, defaultValue, onChange);
  const len = String(v ?? "").length;

  useLayoutEffect(() => {
    const el = inner.current;
    if (!autoResize || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [v, autoResize]);

  const near = maxLength && len >= maxLength * 0.9;
  const counter = maxLength ? (
    <span id={`${id}-count`} className={s.counter} data-near={near || undefined} aria-live={near ? "polite" : "off"}>
      {len}/{maxLength}
    </span>
  ) : null;

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} counter={counter} className={className}>
      <div className={`${s.box} ${s.area}`} data-invalid={!!error || undefined} data-disabled={disabled || undefined}>
        <textarea ref={inner} id={id} rows={rows} maxLength={maxLength} className={`${s.input} ${s.textarea}`} data-auto={autoResize || undefined}
          value={v ?? ""} disabled={disabled} required={required} aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, hint, error, maxLength ? `${id}-count` : null)}
          onChange={e => setV(e.target.value, e)} {...rest} />
      </div>
    </Field>
  );
});

/**
 * <PasswordInput label="รหัสผ่าน" autoComplete="current-password" …Input props />
 * Adds a show/hide toggle button (aria-pressed).
 */
export const PasswordInput = forwardRef(function PasswordInput({ size = "md", ...props }, ref) {
  const [show, setShow] = useState(false);
  return (
    <Input ref={ref} size={size} {...props} type={show ? "text" : "password"}
      suffix={
        <button type="button" className={s.iconBtn} aria-label={show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"} aria-pressed={show} onClick={() => setShow(x => !x)}>
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      } />
  );
});

/**
 * <NumberInput label="ความดันซิสโตลิก" unit="mmHg" min={0} max={300} step={1} precision?
 *              value/defaultValue onChange={(number|null) => …} hint? error? required? size? />
 * Stepper buttons + ArrowUp/ArrowDown (Shift = ×10), PageUp/PageDown, Home/End. role="spinbutton".
 */
export const NumberInput = forwardRef(function NumberInput(
  { label, hint, error, required, size = "md", unit, min, max, step = 1, precision, value, defaultValue = null, onChange, className = "", id: idProp, disabled, readOnly, placeholder, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp || auto;
  const [v, setV] = useValue(value, defaultValue, onChange);
  const [text, setText] = useState(v == null ? "" : String(v));
  const [editing, setEditing] = useState(false);
  const dp = precision ?? (String(step).split(".")[1]?.length || 0);

  const clamp = n => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = n => Number(n.toFixed(dp));
  const commit = n => { const next = n == null || Number.isNaN(n) ? null : round(clamp(n)); setV(next); setText(next == null ? "" : String(next)); };

  function stepBy(mult) {
    const base = v == null ? (min ?? 0) : v;
    commit(v == null ? base : base + mult * step);
  }
  function onKeyDown(e) {
    const big = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowUp") { e.preventDefault(); stepBy(big); }
    else if (e.key === "ArrowDown") { e.preventDefault(); stepBy(-big); }
    else if (e.key === "PageUp") { e.preventDefault(); stepBy(10); }
    else if (e.key === "PageDown") { e.preventDefault(); stepBy(-10); }
    else if (e.key === "Home" && min != null) { e.preventDefault(); commit(min); }
    else if (e.key === "End" && max != null) { e.preventDefault(); commit(max); }
    else if (e.key === "Enter") commit(text === "" ? null : Number(text));
    rest.onKeyDown?.(e);
  }
  const shown = editing ? text : v == null ? "" : String(v);
  const off = disabled || readOnly;

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className={`${s.box} ${s[size]} ${s.number}`} data-invalid={!!error || undefined} data-disabled={disabled || undefined}>
        <button type="button" className={s.step} tabIndex={-1} aria-label="ลดค่า" disabled={off || (min != null && v != null && v <= min)} onClick={() => stepBy(-1)}>
          <Minus size={15} />
        </button>
        <input ref={ref} id={id} type="text" inputMode={dp ? "decimal" : "numeric"} role="spinbutton" className={`${s.input} ${s.num}`}
          value={shown} placeholder={placeholder} disabled={disabled} readOnly={readOnly} required={required}
          aria-valuenow={v ?? undefined} aria-valuemin={min} aria-valuemax={max} aria-valuetext={v != null && unit ? `${v} ${unit}` : undefined}
          aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)}
          {...rest}
          onFocus={e => { setText(v == null ? "" : String(v)); setEditing(true); rest.onFocus?.(e); }}
          onChange={e => { if (/^-?\d*\.?\d*$/.test(e.target.value)) setText(e.target.value); }}
          onBlur={e => { setEditing(false); commit(text === "" || text === "-" ? null : Number(text)); rest.onBlur?.(e); }}
          onKeyDown={onKeyDown} />
        {unit && <span className={s.unit} aria-hidden="true">{unit}</span>}
        <button type="button" className={s.step} tabIndex={-1} aria-label="เพิ่มค่า" disabled={off || (max != null && v != null && v >= max)} onClick={() => stepBy(1)}>
          <Plus size={15} />
        </button>
      </div>
    </Field>
  );
});

export default Input;
