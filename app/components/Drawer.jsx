"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import s from "./Drawer.module.css";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
const DURATION = 240;
let locks = 0;

/**
 * Side panel (portal to document.body).
 * <Drawer open={open} onClose={() => setOpen(false)} side="right|left|bottom" size="sm|md|lg|full"
 *         title="…" description? footer={<…/>} dismissible={true} closeOnOverlay={true}
 *         initialFocus={ref}? ariaLabel? (when no title)>…</Drawer>
 * Focus trap, Esc to close, overlay click, body scroll lock, focus returns to the trigger.
 */
export default function Drawer({ open, onClose, side = "right", size = "md", title, description, footer, dismissible = true, closeOnOverlay = true, initialFocus, ariaLabel, className = "", children }) {
  const id = useId();
  const panel = useRef(null);
  const trigger = useRef(null);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  /* mount → animate in; animate out → unmount */
  useEffect(() => {
    if (open) {
      trigger.current = document.activeElement;
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(r);
    }
    setVisible(false);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setMounted(false), reduce ? 0 : DURATION);
    return () => clearTimeout(t);
  }, [open]);

  /* scroll lock + initial focus + return focus */
  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    if (locks++ === 0) {
      const gap = window.innerWidth - html.clientWidth;
      html.style.overflow = "hidden";
      if (gap > 0) html.style.paddingRight = `${gap}px`;
    }
    const el = panel.current;
    const target = initialFocus?.current || el?.querySelector("[autofocus]") || el?.querySelector(`.${s.body} ${FOCUSABLE.split(",").join(`,.${s.body} `)}`) || el;
    target?.focus({ preventScroll: true });
    const prev = trigger.current;
    return () => {
      if (--locks === 0) { html.style.overflow = ""; html.style.paddingRight = ""; }
      if (prev && typeof prev.focus === "function" && document.contains(prev)) prev.focus({ preventScroll: true });
    };
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (dismissible) onClose?.();
      return;
    }
    if (e.key !== "Tab") return;
    const nodes = [...panel.current.querySelectorAll(FOCUSABLE)].filter(n => n.offsetParent !== null || n === document.activeElement);
    if (!nodes.length) { e.preventDefault(); panel.current.focus(); return; }
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div className={s.root} data-side={side} data-state={visible ? "open" : "closed"} onKeyDown={onKeyDown}>
      <div className={s.overlay} aria-hidden="true" onMouseDown={() => { if (dismissible && closeOnOverlay) onClose?.(); }} />
      <div ref={panel} role="dialog" aria-modal="true" tabIndex={-1}
        aria-labelledby={title ? `${id}-t` : undefined} aria-label={!title ? ariaLabel : undefined}
        aria-describedby={description ? `${id}-d` : undefined}
        className={`${s.panel} ${s[size] || ""} ${className}`}>
        {side === "bottom" && <span className={s.grip} aria-hidden="true" />}
        {(title || dismissible) && (
          <header className={s.head}>
            <div className={s.titles}>
              {title && <h2 id={`${id}-t`}>{title}</h2>}
              {description && <p id={`${id}-d`}>{description}</p>}
            </div>
            {dismissible && <button type="button" className={s.close} aria-label="ปิดแผง" onClick={onClose}><X size={18} /></button>}
          </header>
        )}
        <div className={s.body}>{children}</div>
        {footer && <footer className={s.foot}>{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

export { Drawer };
