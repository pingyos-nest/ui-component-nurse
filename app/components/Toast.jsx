"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Bell, CircleCheck, CircleX, Info, Loader2, X } from "lucide-react";
import s from "./Toast.module.css";

/**
 * const toast = useToast();
 * toast("ข้อความ") · toast.success(title, { description, duration, action: { label, onClick } })
 * toast.error / toast.info / toast.warning / toast.loading
 * toast.promise(promise, { loading, success, error })
 * toast.dismiss(id?) · toast.update(id, opts)
 *
 * Design: white cards that collapse into a stack; hover/focus the stack to expand it.
 */
const Ctx = createContext(null);
const ICONS = {
  default: Bell, success: CircleCheck, error: CircleX, warning: AlertTriangle, info: Info, loading: Loader2,
};
const DEFAULT_MS = 4000;
const MAX = 5;
const VISIBLE_STACKED = 3;
const GAP = 10;
let seq = 0;

function ToastItem({ t, index, offset, expanded, paused, onDismiss, onHeight }) {
  const ref = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const remaining = useRef(t.duration);
  const started = useRef(0);
  const close = useCallback(() => { setLeaving(true); setTimeout(() => onDismiss(t.id), 200); }, [onDismiss, t.id]);

  useLayoutEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(() => onHeight(t.id, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight, t.id]);
  useEffect(() => { const r = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(r); }, []);
  useEffect(() => { remaining.current = t.duration; }, [t.duration, t.type]);
  useEffect(() => {
    if (paused || t.duration === Infinity) return;
    started.current = Date.now();
    const timer = setTimeout(close, remaining.current);
    return () => { clearTimeout(timer); remaining.current -= Date.now() - started.current; };
  }, [paused, close, t.duration, t.type]);

  const hidden = !expanded && index >= VISIBLE_STACKED;
  const y = expanded ? -offset : -index * 12;
  const scale = expanded ? 1 : 1 - index * 0.05;
  const I = ICONS[t.type] || Bell;

  return (
    <li ref={ref} className={s.toast} data-type={t.type} data-front={index === 0 || undefined}
      data-state={leaving ? "leaving" : mounted ? "shown" : "entering"} aria-hidden={hidden || undefined}
      role={t.type === "error" ? "alert" : "status"} aria-live={t.type === "error" ? "assertive" : "polite"}
      style={{ "--y": `${y}px`, "--s": scale, "--o": hidden ? 0 : 1, zIndex: MAX - index }}>
      <span className={s.icon} aria-hidden="true"><I size={18} className={t.type === "loading" ? s.spin : undefined} /></span>
      <div className={s.text}>
        <strong>{t.title}</strong>
        {t.description && <p>{t.description}</p>}
        {t.action && (
          <button type="button" className={s.action} onClick={() => { t.action.onClick?.(); close(); }}>{t.action.label}</button>
        )}
      </div>
      {t.type !== "loading" && (
        <button type="button" className={s.close} aria-label="ปิดการแจ้งเตือน" onClick={close}>
          {t.duration !== Infinity && (
            <svg key={t.type} className={s.ring} viewBox="0 0 32 32" aria-hidden="true">
              <circle className={s.ringTrack} cx="16" cy="16" r="14" />
              <circle className={s.ringValue} cx="16" cy="16" r="14" pathLength="100"
                style={{ animationDuration: `${t.duration}ms`, animationPlayState: paused ? "paused" : "running" }} />
            </svg>
          )}
          <X size={14} />
        </button>
      )}
    </li>
  );
}

export function ToastProvider({ children, position = "bottom-right" }) {
  const [toasts, setToasts] = useState([]);
  const [heights, setHeights] = useState({});
  const [hover, setHover] = useState(false);
  const region = useRef(null);
  const dismiss = useCallback(id => setToasts(ts => (id == null ? [] : ts.filter(t => t.id !== id))), []);
  const onHeight = useCallback((id, h) => setHeights(m => (m[id] === h ? m : { ...m, [id]: h })), []);

  // Keep the region above any open <dialog> (top layer) by re-opening it as a popover.
  useEffect(() => {
    const el = region.current;
    if (!el?.showPopover) return;
    try { if (el.matches(":popover-open")) el.hidePopover(); if (toasts.length) el.showPopover(); } catch {}
    if (!toasts.length) setHover(false);
  }, [toasts.length]);

  const api = useMemo(() => {
    const push = (type, title, opts = {}) => {
      const id = opts.id ?? ++seq;
      const t = { id, type, title, ...opts, duration: opts.duration ?? (type === "loading" ? Infinity : type === "error" ? 6000 : DEFAULT_MS) };
      setToasts(ts => (ts.some(x => x.id === id) ? ts.map(x => (x.id === id ? t : x)) : [t, ...ts].slice(0, MAX)));
      return id;
    };
    const toast = (title, opts) => push(opts?.type || "default", title, opts);
    ["success", "error", "info", "warning", "loading"].forEach(k => { toast[k] = (title, opts) => push(k, title, opts); });
    toast.dismiss = dismiss;
    toast.update = (id, { type = "default", title, ...opts }) => push(type, title, { ...opts, id });
    toast.promise = async (promise, msg) => {
      const id = push("loading", msg.loading);
      try {
        const res = await promise;
        push("success", typeof msg.success === "function" ? msg.success(res) : msg.success, { id });
        return res;
      } catch (e) {
        push("error", typeof msg.error === "function" ? msg.error(e) : msg.error, { id });
        throw e;
      }
    };
    return toast;
  }, [dismiss]);

  // newest first: index 0 is the front card
  let acc = 0;
  const offsets = toasts.map(t => { const o = acc; acc += (heights[t.id] || 72) + GAP; return o; });
  const expanded = hover && toasts.length > 1;
  const frontH = heights[toasts[0]?.id] || 72;
  const regionH = expanded ? acc - GAP : frontH + Math.min(toasts.length - 1, VISIBLE_STACKED - 1) * 12;

  return (
    <Ctx.Provider value={api}>
      {children}
      <ol ref={region} popover="manual" className={s.region} data-position={position} aria-label="การแจ้งเตือน"
        style={{ height: toasts.length ? regionH : 0 }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHover(false); }}>
        {toasts.map((t, i) => (
          <ToastItem key={t.id} t={t} index={i} offset={offsets[i]} expanded={expanded || toasts.length === 1}
            paused={hover} onDismiss={dismiss} onHeight={onHeight} />
        ))}
        {toasts.length > 1 && !expanded && <li className={s.more} aria-hidden="true">{toasts.length} รายการ</li>}
      </ol>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
