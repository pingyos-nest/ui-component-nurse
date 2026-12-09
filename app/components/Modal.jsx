"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, CircleCheck, Info, X } from "lucide-react";
import s from "./Modal.module.css";

/**
 * Modal built on the native <dialog> element (focus trap, Esc, top-layer for free).
 * <Modal open={open} onClose={() => setOpen(false)} title="…" description="…" size="sm|md|lg|full"
 *        variant="center|drawer" footer={<…/>} dismissible={true}>…</Modal>
 */
export default function Modal({ open, onClose, title, description, icon, tone, size = "md", variant = "center", footer, dismissible = true, children }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
    document.documentElement.style.overflow = document.querySelector("dialog[open]") ? "hidden" : "";
  }, [open]);
  useEffect(() => () => { if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = ""; }, []);

  function onCancel(e) { e.preventDefault(); if (dismissible) onClose?.(); }
  function onBackdrop(e) { if (dismissible && e.target === ref.current) onClose?.(); }

  return (
    <dialog ref={ref} className={`${s.dialog} ${s[size]} ${s[variant]}`} onCancel={onCancel} onMouseDown={onBackdrop}
      aria-labelledby={title ? `${id}-t` : undefined} aria-describedby={description ? `${id}-d` : undefined}>
      {open && (
        <div className={s.panel}>
          {(title || dismissible) && (
            <header className={s.head}>
              {icon && <span className={s.icon} data-tone={tone}>{icon}</span>}
              <div className={s.titles}>
                {title && <h2 id={`${id}-t`}>{title}</h2>}
                {description && <p id={`${id}-d`}>{description}</p>}
              </div>
              {dismissible && <button type="button" className={s.close} aria-label="ปิด" onClick={onClose}><X size={18} /></button>}
            </header>
          )}
          {children && <div className={s.body}>{children}</div>}
          {footer && <footer className={s.foot}>{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function ModalButton({ variant = "default", className = "", ...props }) {
  return <button type="button" className={`${s.btn} ${s[`btn_${variant}`] || ""} ${className}`} {...props} />;
}

/* ---------- Confirm dialog as a promise: const ok = await confirm({...}) ---------- */
const ConfirmCtx = createContext(null);
const TONES = { danger: <AlertTriangle size={22} />, info: <Info size={22} />, success: <CircleCheck size={22} /> };

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const confirm = useCallback(opts => new Promise(resolve => setState({ tone: "info", confirmText: "ยืนยัน", cancelText: "ยกเลิก", ...opts, resolve })), []);
  const done = v => { state?.resolve(v); setState(null); };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal open={!!state} onClose={() => done(false)} size="sm" title={state?.title} description={state?.message}
        icon={TONES[state?.tone]} tone={state?.tone}
        footer={<>
          <ModalButton onClick={() => done(false)}>{state?.cancelText}</ModalButton>
          <ModalButton variant={state?.tone === "danger" ? "danger" : "primary"} autoFocus onClick={() => done(true)}>{state?.confirmText}</ModalButton>
        </>} />
    </ConfirmCtx.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmCtx);
  if (!ctx) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return ctx;
}
