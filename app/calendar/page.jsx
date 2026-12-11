"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import base from "../dashboard.module.css";
import s from "./calendar.module.css";
import DatePicker from "../components/DatePicker";
import { Checkbox, RadioGroup } from "../components/Choice";
import Modal, { ModalButton, useConfirm } from "../components/Modal";

const MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const DAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
const TYPES = {
  appointment: { label: "นัดหมาย", color: "#7f5d99" },
  meeting: { label: "ประชุม", color: "#0d9488" },
  shift: { label: "เวร", color: "#16a34a" },
  urgent: { label: "ด่วน", color: "#e11d48" },
};
const KEY = "dashboard-calendar-events";

const pad = n => String(n).padStart(2, "0");
const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const thaiDate = k => { const d = fromKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`; };

function seed() {
  const t = new Date(), k = off => toKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() + off));
  return [
    { id: 1, date: k(0), start: "09:00", end: "10:00", title: "ตรวจสุขภาพ – สมชาย ใจดี", type: "appointment", note: "อายุรกรรม ห้อง 203" },
    { id: 2, date: k(0), start: "13:30", end: "14:30", title: "ประชุมทีมพยาบาล", type: "meeting", note: "" },
    { id: 3, date: k(1), start: "08:00", end: "16:00", title: "เวรเช้า วอร์ด 5", type: "shift", note: "" },
    { id: 4, date: k(2), start: "10:15", end: "11:00", title: "ติดตามอาการ – วรรณา สุขใจ", type: "appointment", note: "กุมารเวช" },
    { id: 5, date: k(4), start: "15:00", end: "15:30", title: "ส่งรายงานประจำเดือน", type: "urgent", note: "" },
    { id: 6, date: k(-3), start: "09:30", end: "10:30", title: "อบรม CPR", type: "meeting", note: "ห้องประชุมใหญ่" },
  ];
}

function EventDialog({ initial, onSave, onDelete, onClose }) {
  const confirm = useConfirm();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) return setError("กรุณากรอกชื่อกิจกรรม");
    if (form.end <= form.start) return setError("เวลาสิ้นสุดต้องหลังเวลาเริ่ม");
    onSave({ ...form, title: form.title.trim() });
  }
  async function remove() {
    if (await confirm({ tone: "danger", title: "ลบกิจกรรมนี้?", message: `“${form.title}” จะถูกลบออกจากปฏิทิน`, confirmText: "ลบกิจกรรม" })) onDelete(form.id);
  }

  return (
    <Modal open onClose={onClose} title={form.id ? "แก้ไขกิจกรรม" : "เพิ่มกิจกรรม"}
      footer={<>
        {form.id && <button type="button" className={s.danger} onClick={remove}><Trash2 size={16} />ลบ</button>}
        <ModalButton onClick={onClose}>ยกเลิก</ModalButton>
        <ModalButton variant="primary" type="submit" form="event-form">บันทึก</ModalButton>
      </>}>
      <form id="event-form" className={s.eventForm} onSubmit={submit}>
        <label>ชื่อกิจกรรม<input autoFocus value={form.title} onChange={e => set("title", e.target.value)} placeholder="เช่น นัดตรวจผู้ป่วย" /></label>
        <div className={s.row3}>
          <DatePicker label="วันที่" required clearable={false} value={form.date} onChange={d => set("date", d)} />
          <label>เริ่ม<input type="time" required value={form.start} onChange={e => set("start", e.target.value)} /></label>
          <label>สิ้นสุด<input type="time" required value={form.end} onChange={e => set("end", e.target.value)} /></label>
        </div>
        <RadioGroup label="ประเภท" variant="chip" value={form.type} onChange={v => set("type", v)}
          options={Object.entries(TYPES).map(([value, t]) => ({ value, label: t.label, color: t.color }))} />
        <label>รายละเอียด<textarea rows={3} value={form.note} onChange={e => set("note", e.target.value)} placeholder="สถานที่ หมายเหตุ ฯลฯ" /></label>
        {error && <p className={s.error} role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export default function CalendarPage() {
  const todayKey = toKey(new Date());
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(todayKey);
  const [filter, setFilter] = useState(Object.keys(TYPES));
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
    setEvents(Array.isArray(saved) ? saved : seed());
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem(KEY, JSON.stringify(events)); } catch {} }, [events, loaded]);

  const visible = useMemo(() => events.filter(e => filter.includes(e.type)), [events, filter]);
  const byDay = useMemo(() => {
    const m = {};
    for (const e of visible) (m[e.date] ||= []).push(e);
    for (const k in m) m[k].sort((a, b) => a.start.localeCompare(b.start));
    return m;
  }, [visible]);

  const y = cursor.getFullYear(), mo = cursor.getMonth();
  const first = new Date(y, mo, 1).getDay();
  const cells = Array.from({ length: 42 }, (_, i) => new Date(y, mo, i - first + 1));
  const monthCount = visible.filter(e => e.date.startsWith(`${y}-${pad(mo + 1)}`)).length;
  const upcoming = visible.filter(e => e.date >= todayKey).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 5);

  const go = n => setCursor(new Date(y, mo + n, 1));
  const goToday = () => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(todayKey); };
  const pick = k => { setSelected(k); const d = fromKey(k); if (d.getMonth() !== mo) setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); };
  const openNew = (date = selected) => setDialog({ title: "", date, start: "09:00", end: "10:00", type: "appointment", note: "" });

  function save(ev) {
    setEvents(list => ev.id ? list.map(e => e.id === ev.id ? ev : e) : [...list, { ...ev, id: Date.now() }]);
    pick(ev.date); setDialog(null);
  }
  function remove(id) { setEvents(list => list.filter(e => e.id !== id)); setDialog(null); }

  function onGridKey(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = fromKey(selected); d.setDate(d.getDate() + step);
    const k = toKey(d); pick(k);
    requestAnimationFrame(() => document.querySelector(`[data-day="${k}"]`)?.focus());
  }

  return (
    <main className={base.main}>
      <div className={base.pageHead}>
        <span className={base.circleIcon}><Calendar size={18} /></span>
        <h1>ปฏิทิน</h1>
        <button className={s.primary} onClick={() => openNew()}><Plus size={18} />เพิ่มกิจกรรม</button>
      </div>

      <div className={s.layout}>
        <section className={`${base.card} ${s.calCard}`}>
          <header className={s.toolbar}>
            <h2>{MONTHS[mo]} {y + 543}<small>{monthCount} กิจกรรม</small></h2>
            <div>
              <div className={s.jump}><DatePicker clearable={false} value={selected} onChange={d => d && pick(d)} placeholder="ไปยังวันที่" /></div>
              <button className={base.pill} onClick={goToday}>วันนี้</button>
              <button className={base.iconBtn} onClick={() => go(-1)} aria-label="เดือนก่อนหน้า"><ChevronLeft size={18} /></button>
              <button className={base.iconBtn} onClick={() => go(1)} aria-label="เดือนถัดไป"><ChevronRight size={18} /></button>
            </div>
          </header>
          <div className={s.weekdays}>{DAYS.map(d => <span key={d}>{d}</span>)}</div>
          <div className={s.grid} role="grid" aria-label={`${MONTHS[mo]} ${y + 543}`} onKeyDown={onGridKey}>
            {cells.map(d => {
              const k = toKey(d), list = byDay[k] || [];
              return (
                <button key={k} data-day={k} role="gridcell"
                  className={`${s.cell} ${d.getMonth() !== mo ? s.out : ""} ${k === todayKey ? s.today : ""}`}
                  aria-selected={k === selected} tabIndex={k === selected ? 0 : -1}
                  aria-label={`${thaiDate(k)} ${list.length ? `${list.length} กิจกรรม` : "ไม่มีกิจกรรม"}`}
                  onClick={() => pick(k)} onDoubleClick={() => openNew(k)}>
                  <span className={s.num}>{d.getDate()}</span>
                  <span className={s.chips}>
                    {list.slice(0, 2).map(e => (
                      <span key={e.id} className={s.chip} style={{ "--c": TYPES[e.type].color }}>{e.start} {e.title}</span>
                    ))}
                    {list.length > 2 && <span className={s.more}>+{list.length - 2} เพิ่มเติม</span>}
                  </span>
                  {list.length > 0 && <span className={s.dots}>{list.slice(0, 3).map(e => <i key={e.id} style={{ background: TYPES[e.type].color }} />)}</span>}
                </button>
              );
            })}
          </div>
          <p className={s.hint}>ดับเบิลคลิกที่วันเพื่อเพิ่มกิจกรรม · ใช้ปุ่มลูกศรเพื่อเลื่อนวัน</p>
        </section>

        <aside className={s.side}>
          <section className={base.card}>
            <header className={s.dayHead}>
              <div><h2>{selected === todayKey ? "วันนี้" : thaiDate(selected)}</h2>
                {selected === todayKey && <small>{thaiDate(selected)}</small>}</div>
              <button className={base.iconBtn} aria-label="เพิ่มกิจกรรมในวันนี้" onClick={() => openNew()}><Plus size={18} /></button>
            </header>
            {(byDay[selected] || []).length ? (
              <ul className={s.agenda}>
                {byDay[selected].map(e => (
                  <li key={e.id} style={{ "--c": TYPES[e.type].color }}>
                    <div>
                      <strong>{e.title}</strong>
                      <span><Clock size={14} />{e.start} – {e.end} · {TYPES[e.type].label}</span>
                      {e.note && <p>{e.note}</p>}
                    </div>
                    <button className={base.iconBtn} aria-label={`แก้ไข ${e.title}`} onClick={() => setDialog(e)}><Pencil size={16} /></button>
                  </li>
                ))}
              </ul>
            ) : <p className={s.emptyDay}>ไม่มีกิจกรรมในวันนี้</p>}
          </section>

          <section className={base.card}>
            <h2 className={s.sideTitle}>ประเภท</h2>
            <div className={s.filters}>
              {Object.entries(TYPES).map(([k, t]) => (
                <Checkbox key={k} label={t.label} color={t.color} end={events.filter(e => e.type === k).length}
                  checked={filter.includes(k)} onChange={on => setFilter(f => on ? [...f, k] : f.filter(x => x !== k))} />
              ))}
            </div>
          </section>

          <section className={base.card}>
            <h2 className={s.sideTitle}>กิจกรรมที่จะถึง</h2>
            {upcoming.length ? (
              <ul className={s.upcoming}>
                {upcoming.map(e => (
                  <li key={e.id}><button onClick={() => pick(e.date)}>
                    <i style={{ background: TYPES[e.type].color }} />
                    <span><strong>{e.title}</strong><small>{thaiDate(e.date)} · {e.start}</small></span>
                  </button></li>
                ))}
              </ul>
            ) : <p className={s.emptyDay}>ไม่มีกิจกรรมที่จะถึง</p>}
          </section>
        </aside>
      </div>

      {dialog && <EventDialog key={dialog.id ?? "new"} initial={dialog} onSave={save} onDelete={remove} onClose={() => setDialog(null)} />}
    </main>
  );
}
