"use client";

import { useState } from "react";
import { CircleCheck, LifeBuoy, Mail, MessageCircle, Phone } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Select from "../components/Select";
import { Alert, Badge, toneOf } from "../components/Alert";
import Accordion from "../components/Accordion";
import PageHead from "../page-head";
import { useToast } from "../components/Toast";

const FAQ = [
  ["ลืมรหัสผ่านต้องทำอย่างไร", "กดลิงก์ “ลืมรหัสผ่าน” ที่หน้าเข้าสู่ระบบ ระบบจะส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลขององค์กร หรือติดต่อฝ่ายไอทีต่อ 1234"],
  ["เพิ่มผู้ใช้ใหม่ได้อย่างไร", "ผู้ดูแลระบบสามารถเพิ่มผู้ใช้ได้ที่เมนู “ผู้ใช้” แล้วกดปุ่ม “เพิ่มผู้ใช้”"],
  ["ข้อมูลในปฏิทินเก็บไว้ที่ไหน", "ในเวอร์ชันตัวอย่างนี้ ข้อมูลเก็บไว้ในเบราว์เซอร์ของคุณ (localStorage) ยังไม่ได้เชื่อมต่อฐานข้อมูลกลาง"],
  ["ส่งออกรายงานเป็นไฟล์ได้หรือไม่", "ได้ ที่เมนู “รายงาน” กดปุ่ม “ส่งออก CSV” เพื่อดาวน์โหลดข้อมูลตามช่วงเวลาที่เลือก"],
];
const CONTACTS = [[Phone, "โทรศัพท์", "ต่อ 1234", "จ.–ศ. 08:30–16:30"], [Mail, "อีเมล", "it@hospital.local", "ตอบกลับภายใน 1 วันทำการ"], [MessageCircle, "แชท", "ทีมไอที", "ออนไลน์ตอนนี้"]];
const TICKETS = [["T-0192", "เครื่องพิมพ์วอร์ด 5 ใช้งานไม่ได้", "กำลังดำเนินการ", "#f59e0b"], ["T-0188", "ขอสิทธิ์เข้าถึงระบบรายงาน", "เสร็จสิ้น", "#16a34a"]];

export default function Support() {
  const [tickets, setTickets] = useState(TICKETS);
  const [sent, setSent] = useState(null);
  const toast = useToast();

  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target), id = `T-0${193 + tickets.length - 2}`;
    setTickets(t => [[id, f.get("subject"), "รอรับเรื่อง", "#1d4ed8"], ...t]);
    setSent(id); e.target.reset(); toast.success(`ส่งเรื่อง ${id} แล้ว`, { description: "ทีมงานจะติดต่อกลับโดยเร็ว" });
  }

  return (
    <main className={base.main}>
      <PageHead icon={LifeBuoy} title="ช่วยเหลือ" desc="ค้นหาคำตอบ หรือแจ้งปัญหาถึงทีมสนับสนุน" />
      <div className={u.grid3} style={{ marginBottom: 22 }}>
        {CONTACTS.map(([I, l, v, d]) => (
          <div key={l} className={u.card} style={{ display: "flex", gap: 14, alignItems: "center", padding: 20 }}>
            <span className={u.avatar} style={{ width: 44, height: 44, "--bg": "#eff6ff", "--fg": "#1d4ed8" }}><I size={18} /></span>
            <span><p className={`${u.small} ${u.muted}`}>{l}</p><strong style={{ fontWeight: 600 }}>{v}</strong><p className={`${u.small} ${u.muted}`}>{d}</p></span>
          </div>
        ))}
      </div>
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <section>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 14 }}>คำถามที่พบบ่อย</h2>
          <Accordion defaultValue="q0" items={FAQ.map(([q, a], i) => ({ id: `q${i}`, title: q, content: a }))} />
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "28px 0 14px" }}>เรื่องที่แจ้งไว้</h2>
          <div className={u.card} style={{ padding: "6px 20px" }}>
            {tickets.map(([id, t, s, c]) => (
              <div key={id} className={u.switchRow}><span><strong>{t}</strong><small>{id}</small></span><Badge tone={toneOf(c)} dot>{s}</Badge></div>
            ))}
          </div>
        </section>
        <form className={`${u.card} ${u.form}`} onSubmit={submit}>
          <div className={u.cardTitle} style={{ margin: 0 }}><h2>แจ้งปัญหา</h2></div>
          <label className={u.field}>หัวข้อ<input name="subject" required placeholder="สรุปปัญหาสั้น ๆ" /></label>
          <div className={u.grid2}>
            <Select label="หมวดหมู่" name="cat" defaultValue="ระบบ / ซอฟต์แวร์" options={["ระบบ / ซอฟต์แวร์", "อุปกรณ์", "บัญชีผู้ใช้", "อื่น ๆ"]} />
            <Select label="ความเร่งด่วน" name="pr" defaultValue="ปกติ" options={[["ปกติ", "#16a34a"], ["สูง", "#d97706"], ["ด่วนมาก", "#e11d48"]].map(([value, c]) => ({ value, label: value, icon: <span className={u.dot} style={{ "--c": c }} /> }))} />
          </div>
          <label className={u.field}>รายละเอียด<textarea name="detail" rows={5} required placeholder="อธิบายปัญหา ขั้นตอนที่ทำ และสิ่งที่เกิดขึ้น" /></label>
          <label className={u.field}>แนบไฟล์ (ถ้ามี)<input type="file" name="file" style={{ paddingBlock: 8 }} /></label>
          {sent && <Alert tone="success" title={`ส่งเรื่องแล้ว เลขที่ ${sent}`} dismissible onDismiss={() => setSent(null)}>ทีมงานจะติดต่อกลับโดยเร็ว</Alert>}
          <button className={u.btnDark} style={{ justifySelf: "end" }}>ส่งเรื่อง</button>
        </form>
      </div>
    </main>
  );
}
