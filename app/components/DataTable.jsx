"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download, Search, X } from "lucide-react";
import s from "./DataTable.module.css";
import Select from "./Select";
import { Checkbox } from "./Choice";
import Pagination from "./Pagination";
import { Skeleton } from "./Progress";

/**
 * Reusable data table.
 * columns: [{ key, label, sortable?, render?(row), value?(row) (for sort/search/export), align?, width?, hideable? (default true) }]
 * props:   rows, loading (skeleton rows), rowKey="id", filters=[{ key, label, options:[[value,label]] }], selectable, bulkActions(selectedRows, clear),
 *          onRowClick(row), pageSizes=[5,10,20], initialSort={key,dir}, exportName, emptyText, toolbar (extra nodes)
 */
export default function DataTable({
  columns, rows, rowKey = "id", filters = [], selectable = false, bulkActions, onRowClick,
  pageSizes = [5, 10, 20], initialSort = null, loading = false, exportName, emptyText = "ไม่พบข้อมูล", toolbar, searchPlaceholder = "ค้นหา...",
}) {
  const val = (row, col) => (col.value ? col.value(row) : row[col.key]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState(initialSort);
  const [filterVals, setFilterVals] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSizes[0]);
  const [selected, setSelected] = useState(new Set());
  const [hidden, setHidden] = useState(new Set());
  const [colsOpen, setColsOpen] = useState(false);
  const [dense, setDense] = useState(false);
  const colsRef = useRef(null);

  useEffect(() => {
    if (!colsOpen) return;
    const close = e => !colsRef.current?.contains(e.target) && setColsOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [colsOpen]);

  const visibleCols = columns.filter(c => !hidden.has(c.key));
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = rows.filter(r =>
      filters.every(f => !filterVals[f.key] || String(r[f.key]) === filterVals[f.key]) &&
      (!term || columns.some(c => String(val(r, c) ?? "").toLowerCase().includes(term))));
    if (sort) {
      const col = columns.find(c => c.key === sort.key);
      out = [...out].sort((a, b) => {
        const x = val(a, col), y = val(b, col);
        const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "th", { numeric: true });
        return sort.dir === "asc" ? r : -r;
      });
    }
    return out;
  }, [rows, q, sort, filterVals, columns, filters]);

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const p = Math.min(page, pages);
  const shown = filtered.slice((p - 1) * size, p * size);
  const pageKeys = shown.map(r => r[rowKey]);
  const allOnPage = pageKeys.length > 0 && pageKeys.every(k => selected.has(k));
  const someOnPage = pageKeys.some(k => selected.has(k));
  const selectedRows = rows.filter(r => selected.has(r[rowKey]));
  const activeFilters = Object.values(filterVals).filter(Boolean).length + (q ? 1 : 0);

  const toggleSort = key => setSort(s => !s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null);
  const toggleRow = k => setSelected(sel => { const n = new Set(sel); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const togglePage = () => setSelected(sel => { const n = new Set(sel); pageKeys.forEach(k => allOnPage ? n.delete(k) : n.add(k)); return n; });
  const clearSel = () => setSelected(new Set());
  const reset = () => { setQ(""); setFilterVals({}); setPage(1); };

  function exportCsv() {
    const data = selectedRows.length ? selectedRows : filtered;
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = "﻿" + [visibleCols.map(c => esc(c.label)).join(","), ...data.map(r => visibleCols.map(c => esc(val(r, c))).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${exportName || "table"}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }


  return (
    <div className={s.wrap}>
      <div className={s.toolbar}>
        <label className={s.search}>
          <Search size={16} />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder={searchPlaceholder} aria-label="ค้นหาในตาราง" />
          {q && <button type="button" aria-label="ล้างคำค้น" onClick={() => setQ("")}><X size={14} /></button>}
        </label>
        {filters.map(f => (
          <div key={f.key} className={s.filter}>
            <Select size="sm" clearable placeholder={`${f.label}: ทั้งหมด`} value={filterVals[f.key] || ""}
              options={f.options.map(([value, label]) => ({ value, label }))}
              onChange={v => { setFilterVals(x => ({ ...x, [f.key]: v })); setPage(1); }} />
          </div>
        ))}
        {activeFilters > 0 && <button type="button" className={s.ghost} onClick={reset}>ล้างตัวกรอง ({activeFilters})</button>}
        <div className={s.tools}>
          {toolbar}
          <button type="button" className={s.ghost} aria-pressed={dense} onClick={() => setDense(!dense)}>{dense ? "แบบปกติ" : "แบบกระชับ"}</button>
          <div className={s.colsWrap} ref={colsRef}>
            <button type="button" className={s.btn} aria-expanded={colsOpen} onClick={() => setColsOpen(!colsOpen)}><Columns3 size={16} />คอลัมน์</button>
            {colsOpen && (
              <div className={s.menu} role="group" aria-label="แสดงคอลัมน์">
                {columns.filter(c => c.hideable !== false).map(c => (
                  <Checkbox key={c.key} label={c.label} className={s.menuItem} checked={!hidden.has(c.key)} disabled={!hidden.has(c.key) && visibleCols.length === 1}
                    onChange={() => setHidden(h => { const n = new Set(h); n.has(c.key) ? n.delete(c.key) : n.add(c.key); return n; })} />
                ))}
              </div>
            )}
          </div>
          {exportName && <button type="button" className={s.btn} onClick={exportCsv}><Download size={16} />CSV</button>}
        </div>
      </div>

      {selectable && selected.size > 0 && (
        <div className={s.bulk} role="status">
          <strong>เลือก {selected.size} รายการ</strong>
          {selected.size < filtered.length && <button type="button" onClick={() => setSelected(new Set(filtered.map(r => r[rowKey])))}>เลือกทั้งหมด {filtered.length}</button>}
          <span className={s.bulkActions}>{bulkActions?.(selectedRows, clearSel)}</span>
          <button type="button" onClick={clearSel} aria-label="ยกเลิกการเลือก"><X size={16} /></button>
        </div>
      )}

      <div className={s.scroll}>
        <table className={`${s.table} ${dense ? s.dense : ""}`} aria-busy={loading || undefined}>
          <thead>
            <tr>
              {selectable && (
                <th className={s.checkCol}>
                  <Checkbox ariaLabel="เลือกทั้งหน้า" checked={allOnPage} indeterminate={!allOnPage && someOnPage} onChange={togglePage} />
                </th>
              )}
              {visibleCols.map(c => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} style={{ width: c.width, textAlign: c.align }} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                    {c.sortable ? (
                      <button type="button" className={s.sortBtn} onClick={() => toggleSort(c.key)} data-active={active || undefined}>
                        {c.label}
                        {active ? (sort.dir === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} className={s.sortIdle} />}
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: Math.min(size, 6) }, (_, i) => (
              <tr key={`sk${i}`} aria-hidden="true">
                {selectable && <td className={s.checkCol}><Skeleton width={16} height={16} radius={5} /></td>}
                {visibleCols.map((c, j) => <td key={c.key}><Skeleton width={`${50 + ((i + j) * 17) % 45}%`} height={13} /></td>)}
              </tr>
            ))}
            {!loading && shown.map(r => {
              const k = r[rowKey], on = selected.has(k);
              return (
                <tr key={k} data-selected={on || undefined} data-clickable={onRowClick ? true : undefined}
                  onClick={onRowClick ? e => !e.target.closest("button,input,a,select,[role=listbox],[role=menu]") && onRowClick(r) : undefined}>
                  {selectable && <td className={s.checkCol}><Checkbox ariaLabel={`เลือกแถว ${k}`} checked={on} onChange={() => toggleRow(k)} /></td>}
                  {visibleCols.map(c => <td key={c.key} style={{ textAlign: c.align }}>{c.render ? c.render(r) : val(r, c)}</td>)}
                </tr>
              );
            })}
            {!loading && !shown.length && (
              <tr><td colSpan={visibleCols.length + (selectable ? 1 : 0)} className={s.empty}>
                <Search size={28} /><strong>{emptyText}</strong>
                {activeFilters > 0 && <button type="button" className={s.ghost} onClick={reset}>ล้างตัวกรอง</button>}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className={s.foot}>
        <Pagination page={p} pages={pages} onChange={setPage} total={filtered.length} size={size}
          onSizeChange={n => { setSize(n); setPage(1); }} sizes={pageSizes} />
      </footer>
    </div>
  );
}
