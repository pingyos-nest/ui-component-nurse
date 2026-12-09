"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Loader2, Minus } from "lucide-react";
import s from "./Choice.module.css";

/* value helpers: controlled (checked/value + onChange) or uncontrolled (defaultChecked/defaultValue) */
function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const cur = value !== undefined ? value : inner;
  return [cur, v => { if (value === undefined) setInner(v); onChange?.(v); }];
}

/**
 * <Checkbox label description checked onChange indeterminate disabled error name value />
 */
export function Checkbox({ label, description, checked, defaultChecked = false, onChange, indeterminate = false, disabled, error, name, value = "on", className = "", color, ariaLabel, end }) {
  const id = useId();
  const ref = useRef(null);
  const [on, setOn] = useControllable(checked, defaultChecked, onChange);
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate; }, [indeterminate]);
  return (
    <div className={`${s.item} ${className}`} data-disabled={disabled || undefined} style={color ? { "--accent": color } : undefined}>
      <span className={s.boxWrap}>
        <input ref={ref} id={id} type="checkbox" aria-label={ariaLabel} className={s.native} checked={on} disabled={disabled} name={name} value={value}
          aria-invalid={!!error || undefined} aria-describedby={description || error ? `${id}-d` : undefined}
          onChange={e => setOn(e.target.checked)} />
        <span className={s.box} data-invalid={!!error || undefined} aria-hidden="true">
          {indeterminate ? <Minus size={13} strokeWidth={3} /> : <Check size={13} strokeWidth={3} />}
        </span>
      </span>
      {(label || description || error) && (
        <span className={s.text}>
          {label && <label htmlFor={id}>{label}</label>}
          {(description || error) && <small id={`${id}-d`} className={error ? s.err : undefined}>{error || description}</small>}
        </span>
      )}
      {end && <span className={s.end}>{end}</span>}
    </div>
  );
}

/**
 * <CheckboxGroup label options value onChange columns exclusive? selectAll? />
 * options: ["A"] | [{ value, label, description?, disabled? }]
 * exclusive: a value (e.g. "ไม่มี") that clears all others when picked
 */
export function CheckboxGroup({ label, options, value, defaultValue = [], onChange, columns = 1, exclusive, selectAll, error, hint, required, variant = "list", name }) {
  const [vals, setVals] = useControllable(value, defaultValue, onChange);
  const opts = options.map(o => (typeof o === "string" ? { value: o, label: o } : o));
  const enabled = opts.filter(o => !o.disabled && o.value !== exclusive).map(o => o.value);
  const all = enabled.length > 0 && enabled.every(v => vals.includes(v));
  const some = enabled.some(v => vals.includes(v));
  const toggle = (v, on) => {
    if (exclusive != null && v === exclusive) return setVals(on ? [v] : []);
    const base = vals.filter(x => x !== exclusive);
    setVals(on ? [...base, v] : base.filter(x => x !== v));
  };
  return (
    <fieldset className={s.group} aria-invalid={!!error || undefined}>
      {label && <legend className={s.legend}>{label}{required && <b aria-hidden="true"> *</b>}</legend>}
      {selectAll && (
        <Checkbox label={selectAll} checked={all} indeterminate={!all && some} className={s.selectAll}
          onChange={on => setVals(on ? [...new Set([...vals.filter(x => x !== exclusive), ...enabled])] : [])} />
      )}
      <div className={`${s.options} ${variant === "card" ? s.cards : ""}`} style={{ "--cols": columns }}>
        {opts.map(o => (
          <Checkbox key={o.value} label={o.label} description={o.description} disabled={o.disabled} name={name} value={o.value}
            className={variant === "card" ? s.card : ""} checked={vals.includes(o.value)} onChange={on => toggle(o.value, on)} />
        ))}
      </div>
      {error ? <small className={s.err} role="alert">{error}</small> : hint && <small className={s.hint}>{hint}</small>}
    </fieldset>
  );
}

/**
 * <RadioGroup label options value onChange variant="list|card|segment|chip" columns />
 * option.color sets the accent for that option (checkbox: color prop)
 */
export function RadioGroup({ label, options, value, defaultValue = "", onChange, variant = "list", columns = 1, error, hint, required, name, disabled }) {
  const uid = useId();
  const [cur, setCur] = useControllable(value, defaultValue, onChange);
  const opts = options.map(o => (typeof o === "string" ? { value: o, label: o } : o));
  const group = name || uid;
  return (
    <fieldset className={s.group} disabled={disabled} aria-invalid={!!error || undefined}>
      {label && <legend className={s.legend}>{label}{required && <b aria-hidden="true"> *</b>}</legend>}
      <div className={`${s.options} ${s[`r_${variant}`] || ""}`} style={{ "--cols": columns }} role="radiogroup" aria-required={required || undefined}>
        {opts.map(o => {
          const id = `${uid}-${o.value}`;
          return (
            <div key={o.value} className={`${s.item} ${variant === "card" ? s.card : ""}`} data-disabled={o.disabled || disabled || undefined} data-checked={cur === o.value || undefined} style={o.color ? { "--accent": o.color } : undefined}>
              <span className={s.boxWrap}>
                <input id={id} type="radio" className={s.native} name={group} value={o.value} checked={cur === o.value} disabled={o.disabled}
                  aria-invalid={!!error || undefined} onChange={() => setCur(o.value)} />
                <span className={s.radio} data-invalid={!!error || undefined} aria-hidden="true" />
              </span>
              <span className={s.text}>
                <label htmlFor={id}>{variant === "chip" && <i className={s.chipDot} />}{o.icon && <span className={s.optIcon}>{o.icon}</span>}{o.label}</label>
                {o.description && <small>{o.description}</small>}
              </span>
            </div>
          );
        })}
      </div>
      {error ? <small className={s.err} role="alert">{error}</small> : hint && <small className={s.hint}>{hint}</small>}
    </fieldset>
  );
}

/**
 * <Switch label description checked onChange size="sm|md" loading disabled labelPosition="end|start" />
 * onChange may return a Promise — the switch shows a spinner and reverts if it rejects.
 */
export function Switch({ label, description, checked, defaultChecked = false, onChange, size = "md", loading: loadingProp, disabled, name, labelPosition = "start", className = "" }) {
  const id = useId();
  const [on, setOn] = useControllable(checked, defaultChecked, undefined);
  const [busy, setBusy] = useState(false);
  const loading = loadingProp || busy;

  async function toggle(next) {
    setOn(next);
    const r = onChange?.(next);
    if (r && typeof r.then === "function") {
      setBusy(true);
      try { await r; } catch { setOn(!next); } finally { setBusy(false); }
    }
  }
  const control = (
    <span className={`${s.switch} ${s[`sw_${size}`]}`} data-on={on || undefined} data-loading={loading || undefined}>
      <input id={id} type="checkbox" role="switch" className={s.native} checked={on} disabled={disabled || loading} name={name}
        aria-busy={loading || undefined} aria-describedby={description ? `${id}-d` : undefined} onChange={e => toggle(e.target.checked)} />
      <span className={s.thumb} aria-hidden="true">{loading && <Loader2 size={size === "sm" ? 10 : 12} className={s.spin} />}</span>
    </span>
  );
  if (!label) return <span className={className}>{control}</span>;
  return (
    <div className={`${s.switchRow} ${labelPosition === "end" ? s.labelEnd : ""} ${className}`} data-disabled={disabled || undefined}>
      <span className={s.text}>
        <label htmlFor={id}>{label}</label>
        {description && <small id={`${id}-d`}>{description}</small>}
      </span>
      {control}
    </div>
  );
}
