"use client";

import { useId, useRef, useState } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";
import s from "./ShiftSchedule.module.css";

export const SHIFTS = {
  "ช": { code: "ช", label: "เช้า", time: "08:00–16:00", tone: "morning" },
  "บ": { code: "บ", label: "บ่าย", time: "16:00–24:00", tone: "evening" },
  "ด": { code: "ด", label: "ดึก", time: "00:00–08:00", tone: "night" },
  O: { code: "O", label: "หยุด", time: "", tone: "off" },
};
const CYCLE = ["ช", "บ", "ด", "O", ""];
const WORK = ["ช", "บ", "ด"];

/**
 * <ShiftSchedule
 *   days={[{ label: "จ.", date: "8 ธ.ค." }, …]}                  // columns (usually 7)
 *   staff={[{ id, name: "พย.สุดา ใจงาม", role: "RN", shifts: ["ช","บ","ด","O","", …] }]}
 *   editable? onChange={(nextStaff, { staffId, day, code }) => …}
 *   minPerShift={2 | { "ช": 3, "บ": 2, "ด": 2 }} todayIndex={2} caption="ตารางเวร วอร์ดอายุรกรรม" />
 * - Editable: click / Enter / Space cycles ช → บ → ด → O → ว่าง; arrow keys move between cells.
 * - Footer rows count staff per shift per day and flag days below minPerShift (icon + text).
 * `staff` is the initial value; the component keeps its own state and reports every change.
 */
export default function ShiftSchedule({ days = [], staff: initial = [], editable, onChange, minPerShift = 0, todayIndex, caption = "ตารางเวรพยาบาล", showLegend = true, className = "" }) {
  const id = useId();
  const [staff, setStaff] = useState(initial);
  const table = useRef(null);
  const minFor = code => (typeof minPerShift === "number" ? minPerShift : minPerShift?.[code] ?? 0);

  function cycle(si, di) {
    const cur = staff[si].shifts?.[di] ?? "";
    const code = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
    const next = staff.map((p, i) => {
      if (i !== si) return p;
      const shifts = [...(p.shifts || [])];
      while (shifts.length < days.length) shifts.push("");
      shifts[di] = code;
      return { ...p, shifts };
    });
    setStaff(next);
    onChange?.(next, { staffId: staff[si].id, day: di, code });
  }

  function onKeyDown(e, si, di) {
    const moves = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    const r = Math.max(0, Math.min(staff.length - 1, si + m[0]));
    const c = Math.max(0, Math.min(days.length - 1, di + m[1]));
    table.current?.querySelector(`[data-cell="${r}-${c}"]`)?.focus();
  }

  const coverage = WORK.map(code => ({
    code,
    min: minFor(code),
    counts: days.map((_, di) => staff.filter(p => p.shifts?.[di] === code).length),
  }));
  const shortDays = days.map((_, di) => coverage.some(c => c.min && c.counts[di] < c.min));

  return (
    <div className={`${s.wrap} ${className}`}>
      {showLegend && (
        <ul className={s.legend} aria-label="คำอธิบายรหัสเวร">
          {Object.values(SHIFTS).map(sh => (
            <li key={sh.code}><span className={s.code} data-tone={sh.tone} aria-hidden="true">{sh.code}</span>{sh.label}{sh.time && <small>{sh.time}</small>}</li>
          ))}
          {editable && <li className={s.hint}>คลิกช่องเพื่อเปลี่ยนเวร • ใช้ปุ่มลูกศรเพื่อเลื่อน</li>}
        </ul>
      )}
      <div className={s.scroll} tabIndex={0} role="region" aria-labelledby={`${id}-cap`}>
        <table className={s.table} ref={table}>
          <caption id={`${id}-cap`} className={s.caption}>{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className={s.staffCol}>บุคลากร</th>
              {days.map((d, di) => (
                <th key={di} scope="col" className={`${s.dayHead} ${di === todayIndex ? s.today : ""}`} aria-current={di === todayIndex ? "date" : undefined}>
                  <span className={s.dayLabel}>{d.label}</span>
                  {d.date && <small>{d.date}</small>}
                  {shortDays[di] && <TriangleAlert size={12} className={s.dayWarn} aria-label="กำลังคนไม่พอ" />}
                </th>
              ))}
              <th scope="col" className={s.totalCol}>เวรรวม</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((p, si) => {
              const total = (p.shifts || []).filter(c => WORK.includes(c)).length;
              return (
                <tr key={p.id ?? p.name}>
                  <th scope="row" className={s.staffCell}>
                    <span className={s.name}>{p.name}</span>
                    {p.role && <span className={s.role}>{p.role}</span>}
                  </th>
                  {days.map((d, di) => {
                    const code = p.shifts?.[di] ?? "";
                    const sh = SHIFTS[code];
                    const desc = sh ? `${sh.label}${sh.time ? ` ${sh.time}` : ""}` : "ว่าง";
                    return (
                      <td key={di} className={`${s.cell} ${di === todayIndex ? s.todayCell : ""}`}>
                        {editable ? (
                          <button type="button" className={s.code} data-tone={sh?.tone || "empty"} data-cell={`${si}-${di}`}
                            tabIndex={si === 0 && di === 0 ? 0 : -1}
                            onClick={() => cycle(si, di)} onKeyDown={e => onKeyDown(e, si, di)}
                            aria-label={`${p.name} ${d.label} ${d.date || ""}: ${desc} กดเพื่อเปลี่ยน`} title={desc}>
                            {code || "–"}
                          </button>
                        ) : (
                          <span className={s.code} data-tone={sh?.tone || "empty"} title={desc}>
                            <span aria-hidden="true">{code || "–"}</span><span className={s.sr}>{desc}</span>
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className={s.total}>{total}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            {coverage.map(c => (
              <tr key={c.code}>
                <th scope="row" className={s.covHead}>
                  <span className={s.covInner}>
                    <span className={s.code} data-tone={SHIFTS[c.code].tone} aria-hidden="true">{c.code}</span>
                    <span>จำนวนเวร{SHIFTS[c.code].label}{c.min ? <small> (ขั้นต่ำ {c.min})</small> : null}</span>
                  </span>
                </th>
                {c.counts.map((n, di) => {
                  const low = c.min && n < c.min;
                  return (
                    <td key={di} className={`${s.cov} ${low ? s.low : ""}`}
                      aria-label={low ? `${n} คน ต่ำกว่าขั้นต่ำ ${c.min}` : `${n} คน`}>
                      {low ? <TriangleAlert size={12} aria-hidden="true" /> : c.min ? <CircleCheck size={12} aria-hidden="true" className={s.ok} /> : null}
                      {n}
                    </td>
                  );
                })}
                <td />
              </tr>
            ))}
          </tfoot>
        </table>
      </div>
      {shortDays.some(Boolean) && (
        <p className={s.warn} role="status">
          <TriangleAlert size={15} aria-hidden="true" />
          กำลังคนไม่พอ: {days.filter((_, i) => shortDays[i]).map(d => `${d.label}${d.date ? ` ${d.date}` : ""}`).join(", ")}
        </p>
      )}
    </div>
  );
}
