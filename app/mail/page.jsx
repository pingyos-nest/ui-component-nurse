"use client";

import { useState } from "react";
import { Archive, Inbox, Mail, PenSquare, Reply, Send, Star, Trash2, X } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { Badge } from "../components/Alert";
import PageHead from "../page-head";
import { useToast } from "../components/Toast";

const INIT = [
  { id: 1, folder: "inbox", from: "ฝ่ายบุคคล", email: "hr@hospital.local", subject: "ประกาศวันหยุดสิ้นปี 2569", body: "เรียนบุคลากรทุกท่าน\n\nโรงพยาบาลกำหนดวันหยุดสิ้นปีระหว่างวันที่ 30 ธ.ค. 2569 – 2 ม.ค. 2570 โดยแผนกฉุกเฉินเปิดให้บริการตามปกติ กรุณาตรวจสอบตารางเวรของท่าน\n\nขอแสดงความนับถือ\nฝ่ายบุคคล", time: "10:24", unread: true, star: true },
  { id: 2, folder: "inbox", from: "นพ.ประเสริฐ มั่นคง", email: "prasert@hospital.local", subject: "ผลการประชุมคณะกรรมการคุณภาพ", body: "สวัสดีครับ\n\nแนบสรุปผลการประชุมเมื่อวานนี้ รบกวนทุกแผนกส่งตัวชี้วัดภายในวันศุกร์นี้ครับ", time: "09:02", unread: true, star: false },
  { id: 3, folder: "inbox", from: "ระบบนัดหมาย", email: "no-reply@hospital.local", subject: "สรุปนัดหมายประจำสัปดาห์", body: "สัปดาห์นี้มีนัดหมายทั้งหมด 142 รายการ ยืนยันแล้ว 118 รายการ รอยืนยัน 24 รายการ", time: "เมื่อวาน", unread: false, star: false },
  { id: 4, folder: "inbox", from: "ฝ่ายเภสัชกรรม", email: "pharmacy@hospital.local", subject: "แจ้งปรับรายการยาในบัญชี", body: "แจ้งปรับปรุงรายการยาในบัญชียาโรงพยาบาล มีผลตั้งแต่ 1 ม.ค. 2570 รายละเอียดตามไฟล์แนบ", time: "7 ธ.ค.", unread: false, star: true },
  { id: 5, folder: "sent", from: "ถึง: ทีมพยาบาลวอร์ด 5", email: "ward5@hospital.local", subject: "ตารางเวรเดือนมกราคม", body: "ส่งตารางเวรเดือนมกราคมมาให้ตรวจสอบครับ หากต้องการแลกเวรแจ้งภายใน 15 ธ.ค.", time: "6 ธ.ค.", unread: false, star: false },
];
const FOLDERS = [["inbox", "กล่องจดหมาย", Inbox], ["starred", "ติดดาว", Star], ["sent", "ส่งแล้ว", Send], ["archive", "เก็บถาวร", Archive], ["trash", "ถังขยะ", Trash2]];

export default function MailPage() {
  const [mails, setMails] = useState(INIT);
  const [folder, setFolder] = useState("inbox");
  const [sel, setSel] = useState(1);
  const [compose, setCompose] = useState(false);
  const list = mails.filter(m => folder === "starred" ? m.star && m.folder !== "trash" : m.folder === folder);
  const mail = mails.find(m => m.id === sel && list.includes(m));
  const patch = (id, p) => setMails(ms => ms.map(m => m.id === id ? { ...m, ...p } : m));
  const toast = useToast();
  const move = (m, folder, msg) => { const prev = m.folder; patch(m.id, { folder }); toast(msg, { description: m.subject, action: { label: "เลิกทำ", onClick: () => patch(m.id, { folder: prev }) } }); };
  const open = id => { setSel(id); patch(id, { unread: false }); };
  const count = f => mails.filter(m => m.folder === f && m.unread).length;

  function send(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    setMails(ms => [{ id: Date.now(), folder: "sent", from: `ถึง: ${f.get("to")}`, email: f.get("to"), subject: f.get("subject") || "(ไม่มีหัวเรื่อง)", body: f.get("body"), time: "เมื่อสักครู่", unread: false, star: false }, ...ms]);
    setCompose(false); toast.success("ส่งอีเมลแล้ว", { description: `ถึง ${f.get("to")}` });
  }

  return (
    <main className={base.main}>
      <PageHead icon={Mail} title="อีเมล"><button className={u.btnDark} onClick={() => setCompose(true)}><PenSquare size={16} />เขียนอีเมล</button></PageHead>
      <div style={{ display: "grid", gridTemplateColumns: "200px 320px minmax(0,1fr)", gap: 18, alignItems: "start" }} className="mail-layout">
        <nav style={{ display: "grid", gap: 4 }} aria-label="โฟลเดอร์">
          {FOLDERS.map(([k, l, I]) => (
            <button key={k} onClick={() => setFolder(k)} aria-current={folder === k ? "page" : undefined}
              style={{ display: "flex", alignItems: "center", gap: 12, height: 42, padding: "0 14px", borderRadius: 99, border: folder === k ? "1px solid var(--line)" : "1px solid transparent", background: folder === k ? "var(--surface)" : "none", font: "inherit", fontWeight: folder === k ? 600 : 500, color: "var(--text)", cursor: "pointer", boxShadow: folder === k ? "0 1px 3px #0000000f" : "none" }}>
              <I size={18} />{l}{count(k) > 0 && <Badge tone="blue" variant="solid" size="sm" style={{ marginInlineStart: "auto" }}>{count(k)}</Badge>}
            </button>
          ))}
        </nav>
        <section className={u.pane}>
          <div className={u.paneHead}><h2>{FOLDERS.find(f => f[0] === folder)[1]}</h2><span className={`${u.small} ${u.muted}`}>{list.length} ฉบับ</span></div>
          {list.map(m => (
            <button key={m.id} className={u.listBtn} aria-current={m.id === sel} onClick={() => open(m.id)}>
              {m.unread ? <span className={u.dot} style={{ "--c": "#7f5d99", marginTop: 6 }} /> : <span style={{ width: 8 }} />}
              <div><strong style={{ fontWeight: m.unread ? 700 : 500 }}>{m.from}</strong><p style={{ color: "var(--text)", fontWeight: m.unread ? 600 : 400 }}>{m.subject}</p><p>{m.body.replace(/\n/g, " ")}</p></div>
              <span className={`${u.small} ${u.muted}`}>{m.time}</span>
            </button>
          ))}
          {!list.length && <p className={u.empty}>ไม่มีอีเมล</p>}
        </section>
        <article className={u.card} style={{ minHeight: 420 }}>
          {mail ? (<>
            <div style={{ display: "flex", gap: 4, justifyContent: "flex-end", marginBottom: 12 }}>
              <button className={u.icon} aria-label="ติดดาว" onClick={() => patch(mail.id, { star: !mail.star })}><Star size={18} fill={mail.star ? "#f59e0b" : "none"} color={mail.star ? "#f59e0b" : "currentColor"} /></button>
              <button className={u.icon} aria-label="เก็บถาวร" onClick={() => move(mail, "archive", "ย้ายไปเก็บถาวรแล้ว")}><Archive size={18} /></button>
              <button className={u.icon} aria-label="ลบ" onClick={() => move(mail, "trash", "ย้ายไปถังขยะแล้ว")}><Trash2 size={18} /></button>
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: 16 }}>{mail.subject}</h2>
            <div className={u.person} style={{ marginBottom: 20 }}><span className={u.avatar} style={{ "--bg": "#ebe3f2", "--fg": "#7f5d99" }}>{mail.from.replace(/^(ถึง: |นพ\.)/, "").slice(0, 2)}</span>
              <span><strong>{mail.from}</strong><small>{mail.email} · {mail.time}</small></span></div>
            <p style={{ whiteSpace: "pre-line", lineHeight: 1.8, color: "var(--text-2)" }}>{mail.body}</p>
            <button className={u.btn} style={{ marginTop: 24 }} onClick={() => setCompose(true)}><Reply size={16} />ตอบกลับ</button>
          </>) : <div className={u.empty}><Mail size={28} />เลือกอีเมลเพื่ออ่าน</div>}
        </article>
      </div>

      {compose && (
        <div role="dialog" aria-label="เขียนอีเมล" className={u.card} style={{ position: "fixed", zIndex: 25, right: 24, bottom: 24, width: "min(480px, calc(100% - 32px))", boxShadow: "0 20px 60px #0003" }}>
          <form className={u.form} onSubmit={send}>
            <div className={u.cardTitle} style={{ margin: 0 }}><h2>ข้อความใหม่</h2><button type="button" className={u.icon} aria-label="ปิด" onClick={() => setCompose(false)}><X size={18} /></button></div>
            <label className={u.field}>ถึง<input name="to" type="email" required defaultValue={mail?.folder === "inbox" ? mail.email : ""} /></label>
            <label className={u.field}>หัวเรื่อง<input name="subject" defaultValue={mail?.folder === "inbox" ? `Re: ${mail.subject}` : ""} /></label>
            <label className={u.field}>ข้อความ<textarea name="body" rows={5} required /></label>
            <button className={u.btnDark} style={{ justifySelf: "end" }}><Send size={16} />ส่ง</button>
          </form>
        </div>
      )}
      <style>{`@media(max-width:1100px){.mail-layout{grid-template-columns:minmax(0,1fr)!important}.mail-layout>nav{display:flex!important;flex-wrap:wrap}}`}</style>
    </main>
  );
}
