"use client";

import { useState } from "react";
import { CheckCheck, Megaphone, MessagesSquare, Send } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { Switch } from "../components/Choice";
import { Badge } from "../components/Alert";
import PageHead from "../page-head";
import { useToast } from "../components/Toast";

const GROUPS = [["all", "บุคลากรทั้งหมด", 248], ["nurse", "พยาบาล", 120], ["doctor", "แพทย์", 46], ["staff", "เจ้าหน้าที่", 82]];
const CHANNELS = [["app", "แจ้งเตือนในแอป"], ["email", "อีเมล"], ["sms", "SMS"]];
const INIT = [
  { id: 1, title: "ซ้อมแผนอพยพหนีไฟ", body: "วันพฤหัสที่ 12 ธ.ค. เวลา 14:00 น. ขอให้ทุกหน่วยงานเข้าร่วม", to: ["all"], urgent: true, date: "9 ธ.ค. 2569", read: 86 },
  { id: 2, title: "อัปเดตแนวทางการให้ยาความเสี่ยงสูง", body: "กรุณาศึกษาแนวทางฉบับใหม่ในคลังความรู้ก่อนวันที่ 20 ธ.ค.", to: ["nurse", "doctor"], urgent: false, date: "6 ธ.ค. 2569", read: 72 },
  { id: 3, title: "ระบบจะปิดปรับปรุงคืนวันเสาร์", body: "ระบบนัดหมายจะปิดปรับปรุงเวลา 00:00–02:00 น.", to: ["all"], urgent: false, date: "3 ธ.ค. 2569", read: 94 },
];

export default function Messenger() {
  const [items, setItems] = useState(INIT);
  const [to, setTo] = useState(["all"]);
  const [ch, setCh] = useState(["app"]);
  const [form, setForm] = useState({ title: "", body: "", urgent: false });
  const toast = useToast();
  const toggle = (list, set, v) => set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
  const reach = to.includes("all") ? 248 : GROUPS.filter(g => to.includes(g[0])).reduce((s, g) => s + g[2], 0);

  function submit(e) {
    e.preventDefault();
    setItems(it => [{ id: Date.now(), ...form, to, date: "วันนี้", read: 0 }, ...it]);
    toast.success("ส่งประกาศเรียบร้อย", { description: `“${form.title}” ถึง ${reach} คน` }); setForm({ title: "", body: "", urgent: false });
  }
  const chip = (on, c = "#7f5d99") => ({ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 99, font: "inherit", fontSize: ".85rem", fontWeight: 500, cursor: "pointer", border: `1px solid ${on ? c : "#e4e4e7"}`, background: on ? `color-mix(in srgb,${c} 8%,white)` : "#fff", color: on ? c : "#3f3f46" });

  return (
    <main className={base.main}>
      <PageHead icon={MessagesSquare} title="ข้อความประกาศ" desc="ส่งประกาศถึงกลุ่มบุคลากรผ่านหลายช่องทางพร้อมกัน" />
      <div className={u.grid2} style={{ alignItems: "start", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)" }}>
        <form className={`${u.card} ${u.form}`} onSubmit={submit}>
          <div className={u.cardTitle} style={{ margin: 0 }}><h2><Megaphone size={18} style={{ verticalAlign: -3, marginInlineEnd: 8 }} />สร้างประกาศ</h2></div>
          <label className={u.field}>หัวข้อ<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
          <label className={u.field}>ข้อความ<textarea required rows={4} maxLength={300} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
            <small className={u.muted} style={{ justifySelf: "end", fontWeight: 400 }}>{form.body.length}/300</small></label>
          <div className={u.field}>ส่งถึง<div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {GROUPS.map(([k, l, n]) => <button type="button" key={k} aria-pressed={to.includes(k)} style={chip(to.includes(k))} onClick={() => toggle(to, setTo, k)}>{l} · {n}</button>)}
          </div></div>
          <div className={u.field}>ช่องทาง<div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {CHANNELS.map(([k, l]) => <button type="button" key={k} aria-pressed={ch.includes(k)} style={chip(ch.includes(k), "#18181b")} onClick={() => toggle(ch, setCh, k)}>{l}</button>)}
          </div></div>
          <Switch label="ประกาศด่วน" description="ปักหมุดและแจ้งเตือนแบบเสียง" checked={form.urgent} onChange={on => setForm({ ...form, urgent: on })} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span className={`${u.small} ${u.muted}`}>จะส่งถึงประมาณ {reach} คน</span>
            <button className={u.btnDark} disabled={!to.length || !ch.length}><Send size={16} />ส่งประกาศ</button>
          </div>
        </form>

        <section className={u.card}>
          <div className={u.cardTitle}><h2>ประกาศที่ส่งแล้ว</h2><span className={`${u.small} ${u.muted}`}>{items.length} รายการ</span></div>
          <div style={{ display: "grid", gap: 12 }}>
            {items.map(it => (
              <article key={it.id} style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 16, borderInlineStart: it.urgent ? "3px solid #e11d48" : "1px solid #e4e4e7" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <strong style={{ fontWeight: 600, flex: 1 }}>{it.title}</strong>
                  {it.urgent && <Badge tone="red">ด่วน</Badge>}
                </div>
                <p style={{ fontSize: ".875rem", color: "var(--text-3)", marginBottom: 12 }}>{it.body}</p>
                <div className={`${u.small} ${u.muted}`} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span>{it.date}</span><span>ถึง: {it.to.map(k => GROUPS.find(g => g[0] === k)[1]).join(", ")}</span>
                  <span style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 4 }}><CheckCheck size={14} color="#7f5d99" />อ่านแล้ว {it.read}%</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
