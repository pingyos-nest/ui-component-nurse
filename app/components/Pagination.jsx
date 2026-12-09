"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import Select from "./Select";
import s from "./Pagination.module.css";

/** Page list with ellipses: [1, "…", 4, 5, 6, "…", 20] */
export function pageRange(page, pages, siblings = 1) {
  const total = siblings * 2 + 5;
  if (pages <= total) return Array.from({ length: pages }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2), right = Math.min(page + siblings, pages - 1);
  const out = [1];
  if (left > 2) out.push("…l"); else for (let i = 2; i < left; i++) out.push(i);
  for (let i = left; i <= right; i++) out.push(i);
  if (right < pages - 1) out.push("…r"); else for (let i = right + 1; i < pages; i++) out.push(i);
  out.push(pages);
  return out;
}

/** Slice helper: const { items, page, setPage, pages } = usePagination(list, 10) */
export function usePagination(list, initialSize = 10) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initialSize);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(page, pages);
  return { page: p, setPage, size, setSize: n => { setSize(n); setPage(1); }, pages, total: list.length, items: list.slice((p - 1) * size, p * size) };
}

/**
 * <Pagination page pages onChange total? size? onSizeChange? sizes? variant="default|simple|minimal" edges siblings jump info label />
 */
export default function Pagination({
  page, pages, onChange, total, size, onSizeChange, sizes = [10, 20, 50], variant = "default",
  edges = true, siblings = 1, jump = false, info = true, label = "เปลี่ยนหน้า", className = "",
}) {
  const [draft, setDraft] = useState("");
  const go = n => { const v = Math.min(pages, Math.max(1, n)); if (v !== page) onChange(v); };
  const from = total ? (page - 1) * size + 1 : 0, to = total ? Math.min(page * size, total) : 0;

  const nav = (
    <nav className={`${s.nav} ${s[variant]}`} aria-label={label}>
      {edges && variant === "default" && (
        <button type="button" className={s.btn} disabled={page <= 1} onClick={() => go(1)} aria-label="หน้าแรก"><ChevronsLeft size={16} /></button>
      )}
      <button type="button" className={`${s.btn} ${variant !== "default" ? s.wide : ""}`} disabled={page <= 1} onClick={() => go(page - 1)} aria-label="หน้าก่อนหน้า">
        <ChevronLeft size={16} />{variant !== "default" && <span>ก่อนหน้า</span>}
      </button>

      {variant === "default" && pageRange(page, pages, siblings).map(n => typeof n === "string"
        ? <span key={n} className={s.ellipsis} aria-hidden="true">…</span>
        : <button type="button" key={n} className={s.btn} aria-current={n === page ? "page" : undefined} aria-label={`หน้า ${n}`} onClick={() => go(n)}>{n}</button>
      )}
      {variant === "simple" && <span className={s.status} aria-live="polite">หน้า <b>{page}</b> จาก {pages}</span>}
      {variant === "minimal" && (
        <span className={s.dots} aria-hidden="true">
          {Array.from({ length: Math.min(pages, 7) }, (_, i) => <i key={i} data-on={i === Math.min(page - 1, 6) || undefined} />)}
        </span>
      )}

      <button type="button" className={`${s.btn} ${variant !== "default" ? s.wide : ""}`} disabled={page >= pages} onClick={() => go(page + 1)} aria-label="หน้าถัดไป">
        {variant !== "default" && <span>ถัดไป</span>}<ChevronRight size={16} />
      </button>
      {edges && variant === "default" && (
        <button type="button" className={s.btn} disabled={page >= pages} onClick={() => go(pages)} aria-label="หน้าสุดท้าย"><ChevronsRight size={16} /></button>
      )}
    </nav>
  );

  if (!info && !onSizeChange && !jump) return <div className={className}>{nav}</div>;
  return (
    <div className={`${s.bar} ${className}`}>
      {info && total != null && <span className={s.info}>แสดง <b>{from}–{to}</b> จาก <b>{total.toLocaleString()}</b> รายการ</span>}
      {onSizeChange && (
        <div className={s.size}>แถวต่อหน้า
          <span style={{ width: 84 }}><Select size="sm" value={size} onChange={onSizeChange} options={sizes.map(n => ({ value: n, label: String(n) }))} /></span>
        </div>
      )}
      {nav}
      {jump && (
        <form className={s.jump} onSubmit={e => { e.preventDefault(); const n = parseInt(draft, 10); if (n) go(n); setDraft(""); }}>
          <label>ไปหน้า<input inputMode="numeric" value={draft} onChange={e => setDraft(e.target.value.replace(/\D/g, ""))} placeholder={String(page)} aria-label={`ไปหน้า (1–${pages})`} /></label>
        </form>
      )}
    </div>
  );
}
