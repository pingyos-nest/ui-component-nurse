"use client";

import { Fragment, useId } from "react";
import { Ban, CircleCheck, CircleDot, Clock, Hourglass, OctagonAlert, Pill, Syringe } from "lucide-react";
import s from "./Timeline.module.css";

/**
 * <Timeline
 *   items={[{ id?, date?: "11 ธ.ค. 2569", time: "08:00", title, description?, tone?: "neutral|info|success|warning|danger",
 *             icon?: <Pill size={14}/>, by?: "พย.สุดา", tag?: "ยา" }]}
 *   variant="default|compact" groupByDate? (default true when any item has a date) label="บันทึกทางการพยาบาล" />
 * Rendered as an ordered list; date headings separate groups.
 */
export function Timeline({ items = [], variant = "default", groupByDate, label = "ไทม์ไลน์", className = "" }) {
  const group = groupByDate ?? items.some(i => i.date);
  const groups = [];
  for (const it of items) {
    const key = group ? it.date || "" : "";
    const last = groups[groups.length - 1];
    if (last && last.date === key) last.items.push(it);
    else groups.push({ date: key, items: [it] });
  }
  return (
    <div className={`${s.timeline} ${variant === "compact" ? s.compact : ""} ${className}`}>
      {groups.map((g, gi) => (
        <Fragment key={`${g.date}-${gi}`}>
          {g.date && <h4 className={s.dateHead}>{g.date}</h4>}
          <ol className={s.list} aria-label={g.date ? `${label} ${g.date}` : label}>
            {g.items.map((it, i) => (
              <li key={it.id ?? `${gi}-${i}`} className={s.item} data-tone={it.tone || "neutral"}>
                <span className={s.marker} aria-hidden="true">{it.icon || <span className={s.dot} />}</span>
                <div className={s.content}>
                  <div className={s.row}>
                    {it.time && <time className={s.time}>{it.time}</time>}
                    <strong className={s.title}>{it.title}</strong>
                    {it.tag && <span className={s.tag}>{it.tag}</span>}
                  </div>
                  {it.description && variant !== "compact" && <p className={s.desc}>{it.description}</p>}
                  {it.by && <p className={s.by}>โดย {it.by}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Fragment>
      ))}
      {!items.length && <p className={s.empty}>ยังไม่มีรายการ</p>}
    </div>
  );
}

export const DOSE_STATUS = {
  given: { label: "ให้แล้ว", Icon: CircleCheck, tone: "success" },
  due: { label: "ถึงเวลา", Icon: Clock, tone: "info" },
  overdue: { label: "เลยเวลา", Icon: OctagonAlert, tone: "danger" },
  held: { label: "งดให้", Icon: Ban, tone: "neutral" },
  pending: { label: "รอเวลา", Icon: Hourglass, tone: "muted" },
};
const CAN_GIVE = new Set(["due", "overdue", "pending"]);

/**
 * <MedicationSchedule
 *   meds={[{ id, name: "Ceftriaxone", dose: "2 g", route: "IV", frequency?: "OD", note?: "ผสม NSS 100 ml",
 *            highAlert?: true, times: [{ time: "08:00", status: "given|due|overdue|held|pending", by?: "พย.สุดา", note? }] }]}
 *   onAdminister={(med, slot, index) => …}   // shows "ให้ยา" button on due/overdue (and pending if allowPending) slots
 *   allowPending? title="บันทึกการให้ยา (MAR)" />
 */
export function MedicationSchedule({ meds = [], onAdminister, allowPending, title = "บันทึกการให้ยา (MAR)", className = "" }) {
  const id = useId();
  const counts = meds.flatMap(m => m.times).reduce((a, t) => ({ ...a, [t.status]: (a[t.status] || 0) + 1 }), {});
  return (
    <section className={`${s.mar} ${className}`} aria-labelledby={`${id}-t`}>
      <div className={s.marHead}>
        <h3 id={`${id}-t`}>{title}</h3>
        <ul className={s.legend} aria-label="สรุปสถานะ">
          {Object.entries(DOSE_STATUS).map(([k, d]) => (
            <li key={k} data-tone={d.tone}><d.Icon size={13} aria-hidden="true" />{d.label} <b>{counts[k] || 0}</b></li>
          ))}
        </ul>
      </div>
      <ul className={s.meds}>
        {meds.map(m => (
          <li key={m.id ?? m.name} className={s.med}>
            <div className={s.medInfo}>
              <span className={s.medIcon} aria-hidden="true">{/iv|im|sc/i.test(m.route) ? <Syringe size={16} /> : <Pill size={16} />}</span>
              <div>
                <strong className={s.medName}>
                  {m.name}
                  {m.highAlert && <span className={s.highAlert} title="ยาที่มีความเสี่ยงสูง">High Alert</span>}
                </strong>
                <p className={s.medMeta}>
                  <span>{m.dose}</span><span>{m.route}</span>{m.frequency && <span>{m.frequency}</span>}
                </p>
                {m.note && <p className={s.medNote}>{m.note}</p>}
              </div>
            </div>
            <ol className={s.slots} aria-label={`เวลาให้ยา ${m.name}`}>
              {m.times.map((t, i) => {
                const d = DOSE_STATUS[t.status] || DOSE_STATUS.pending;
                const canGive = onAdminister && CAN_GIVE.has(t.status) && (t.status !== "pending" || allowPending);
                return (
                  <li key={`${t.time}-${i}`} className={s.slot} data-tone={d.tone} data-status={t.status}>
                    <time className={s.slotTime}>{t.time}</time>
                    <span className={s.slotStatus}><d.Icon size={14} aria-hidden="true" />{d.label}</span>
                    {t.by && <span className={s.slotBy}>{t.by}</span>}
                    {t.note && <span className={s.slotBy}>{t.note}</span>}
                    {canGive && (
                      <button type="button" className={s.give} onClick={() => onAdminister(m, t, i)}
                        aria-label={`บันทึกให้ยา ${m.name} ${m.dose} เวลา ${t.time}`}>
                        <CircleDot size={13} aria-hidden="true" />ให้ยา
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ul>
      {!meds.length && <p className={s.empty}>ไม่มีรายการยา</p>}
    </section>
  );
}

export default Timeline;
