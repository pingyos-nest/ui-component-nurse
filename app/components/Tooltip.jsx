"use client";

import { cloneElement, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import s from "./Tooltip.module.css";

/**
 * <Tooltip content="บันทึก" shortcut="⌘S" placement="top|bottom|left|right" variant="dark|light" delay={300}>
 *   <button>…</button>
 * </Tooltip>
 * - Shows on hover (after delay) and on keyboard focus; Esc hides it.
 * - Auto-flips when there is no room; rendered as a popover so it stays above modals.
 * - content can be a string or rich JSX (title + description).
 */
export default function Tooltip({ content, shortcut, placement = "top", variant = "dark", delay = 300, disabled, maxWidth = 260, children }) {
  const id = useId();
  const anchor = useRef(null);
  const tip = useRef(null);
  const timer = useRef(0);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);

  const show = useCallback((instant) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), instant ? 0 : delay);
  }, [delay]);
  const hide = useCallback(() => { clearTimeout(timer.current); setOpen(false); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === "Escape") hide(); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, true);
    return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("scroll", hide, true); };
  }, [open, hide]);

  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) { setPos(null); return; }
    try { el.showPopover?.(); } catch {}
    const a = anchor.current.getBoundingClientRect(), t = el.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight, gap = 8, m = 8;
    const fits = {
      top: a.top - t.height - gap >= m, bottom: a.bottom + t.height + gap <= vh - m,
      left: a.left - t.width - gap >= m, right: a.right + t.width + gap <= vw - m,
    };
    const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
    const side = fits[placement] ? placement : fits[opposite[placement]] ? opposite[placement] : placement;
    let top, left;
    if (side === "top" || side === "bottom") {
      top = side === "top" ? a.top - t.height - gap : a.bottom + gap;
      left = Math.min(Math.max(a.left + a.width / 2 - t.width / 2, m), vw - t.width - m);
    } else {
      left = side === "left" ? a.left - t.width - gap : a.right + gap;
      top = Math.min(Math.max(a.top + a.height / 2 - t.height / 2, m), vh - t.height - m);
    }
    const arrow = side === "top" || side === "bottom" ? a.left + a.width / 2 - left : a.top + a.height / 2 - top;
    setPos({ top, left, side, arrow });
    return () => { try { el.hidePopover?.(); } catch {} };
  }, [open, placement]);

  if (disabled || !content || !isValidElement(children)) return children;

  const child = cloneElement(children, {
    ref: node => {
      anchor.current = node;
      const r = children.props.ref ?? children.ref;
      if (typeof r === "function") r(node); else if (r) r.current = node;
    },
    "aria-describedby": open ? id : children.props["aria-describedby"],
    onMouseEnter: e => { children.props.onMouseEnter?.(e); show(); },
    onMouseLeave: e => { children.props.onMouseLeave?.(e); hide(); },
    onFocus: e => { children.props.onFocus?.(e); if (e.target.matches?.(":focus-visible")) show(true); },
    onBlur: e => { children.props.onBlur?.(e); hide(); },
    onPointerDown: e => { children.props.onPointerDown?.(e); hide(); },
  });

  return (
    <>
      {child}
      {open && createPortal(
        <div ref={tip} id={id} role="tooltip" popover="manual" className={s.tip} data-variant={variant} data-side={pos?.side || placement}
          style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, maxWidth, "--arrow": `${pos?.arrow ?? 0}px`, visibility: pos ? "visible" : "hidden" }}>
          <span className={s.content}>{content}</span>
          {shortcut && <kbd className={s.kbd}>{shortcut}</kbd>}
          <i className={s.arrow} aria-hidden="true" />
        </div>,
        document.body,
      )}
    </>
  );
}

/** Rich tooltip body helper */
export function TooltipCard({ title, children }) {
  return <span className={s.card}><strong>{title}</strong>{children && <span>{children}</span>}</span>;
}
