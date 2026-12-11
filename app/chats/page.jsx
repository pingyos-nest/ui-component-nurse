"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Paperclip, Phone, Search, Send, Smile, Video } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";

const INIT = [
  { id: 1, name: "ทีมพยาบาลวอร์ด 5", group: true, bg: "#ebe3f2", fg: "#7f5d99", online: true, msgs: [
    { me: false, who: "วรรณา", text: "เวรดึกคืนนี้มีใครสลับได้บ้างคะ", time: "08:12" },
    { me: true, text: "ผมสลับให้ได้ครับ", time: "08:15" },
    { me: false, who: "กมลชนก", text: "ขอบคุณมากค่ะ 🙏", time: "08:16" },
  ] },
  { id: 2, name: "นพ.ประเสริฐ มั่นคง", bg: "#dcfce7", fg: "#15803d", online: true, msgs: [
    { me: false, text: "ผลแล็บของคนไข้เตียง 12 ออกแล้วหรือยังครับ", time: "09:40" },
    { me: true, text: "ออกแล้วค่ะ ส่งเข้าระบบแล้ว", time: "09:42" },
  ] },
  { id: 3, name: "ฝ่ายเภสัชกรรม", group: true, bg: "#fef3c7", fg: "#b45309", online: false, msgs: [
    { me: false, who: "เภสัช", text: "ยาที่ขอเบิกเมื่อวานจัดส่งแล้วนะคะ", time: "เมื่อวาน" },
  ] },
  { id: 4, name: "สมชาย ใจดี", bg: "#fce7f3", fg: "#be185d", online: false, msgs: [
    { me: false, text: "พรุ่งนี้ประชุมกี่โมงครับ", time: "จ." },
  ] },
];
const now = () => new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });

export default function Chats() {
  const [chats, setChats] = useState(INIT);
  const [sel, setSel] = useState(1);
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const end = useRef(null);
  const chat = chats.find(c => c.id === sel);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [sel, chat.msgs.length]);

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const msg = { me: true, text: text.trim(), time: now() };
    setChats(cs => cs.map(c => c.id === sel ? { ...c, msgs: [...c.msgs, msg] } : c));
    setText("");
    const id = sel;
    setTimeout(() => setChats(cs => cs.map(c => c.id === id ? { ...c, msgs: [...c.msgs, { me: false, who: c.group ? "ทีม" : undefined, text: "รับทราบครับ/ค่ะ 👍", time: now() }] } : c)), 1200);
  }

  return (
    <main className={base.main}>
      <PageHead icon={MessageSquare} title="แชท" />
      <div className={u.split} style={{ height: "min(680px, calc(100dvh - 260px))", minHeight: 480 }}>
        <section className={u.pane} style={{ height: "100%", overflowY: "auto" }}>
          <div className={u.paneHead}><label className={u.search} style={{ width: "100%" }}><Search size={16} /><input placeholder="ค้นหาแชท" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาแชท" /></label></div>
          {chats.filter(c => c.name.includes(q.trim())).map(c => {
            const last = c.msgs.at(-1);
            return (
              <button key={c.id} className={u.listBtn} aria-current={c.id === sel} onClick={() => setSel(c.id)}>
                <span style={{ position: "relative" }}><span className={u.avatar} style={{ "--bg": c.bg, "--fg": c.fg }}>{c.name.replace(/^นพ\./, "").slice(0, 2)}</span>
                  {c.online && <i style={{ position: "absolute", right: 0, bottom: 0, width: 10, height: 10, borderRadius: "50%", background: "#16a34a", border: "2px solid var(--surface)" }} />}</span>
                <div><strong>{c.name}</strong><p>{last.me ? "คุณ: " : ""}{last.text}</p></div>
                <span className={`${u.small} ${u.muted}`}>{last.time}</span>
              </button>
            );
          })}
        </section>

        <section className={u.pane} style={{ height: "100%", display: "grid", gridTemplateRows: "auto 1fr auto" }}>
          <header className={u.paneHead}>
            <span className={u.person}><span className={u.avatar} style={{ "--bg": chat.bg, "--fg": chat.fg }}>{chat.name.replace(/^นพ\./, "").slice(0, 2)}</span>
              <span><strong>{chat.name}</strong><small style={{ color: chat.online ? "#16a34a" : "#71717a" }}>{chat.online ? "ออนไลน์" : "ออฟไลน์"}</small></span></span>
            <span><button className={u.icon} aria-label="โทร"><Phone size={18} /></button><button className={u.icon} aria-label="วิดีโอคอล"><Video size={18} /></button></span>
          </header>
          <div style={{ overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12, background: "var(--surface-2)" }} aria-live="polite">
            {chat.msgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "75%" }}>
                {m.who && !m.me && <small className={u.muted} style={{ fontSize: ".75rem", marginInlineStart: 4 }}>{m.who}</small>}
                <p style={{ padding: "10px 14px", borderRadius: 18, borderEndEndRadius: m.me ? 6 : 18, borderEndStartRadius: m.me ? 18 : 6, background: m.me ? "var(--text)" : "var(--surface)", color: m.me ? "var(--surface)" : "var(--text)", border: m.me ? 0 : "1px solid var(--line)", fontSize: ".9rem" }}>{m.text}</p>
                <small className={u.muted} style={{ display: "block", fontSize: ".7rem", textAlign: m.me ? "end" : "start", marginTop: 4 }}>{m.time}</small>
              </div>
            ))}
            <span ref={end} />
          </div>
          <form onSubmit={send} style={{ display: "flex", gap: 8, alignItems: "center", padding: 12, borderTop: "1px solid var(--line-soft)" }}>
            <button type="button" className={u.icon} aria-label="แนบไฟล์"><Paperclip size={18} /></button>
            <label className={u.search} style={{ flex: 1, width: "auto" }}><input value={text} onChange={e => setText(e.target.value)} placeholder="พิมพ์ข้อความ..." aria-label="ข้อความ" /><Smile size={18} /></label>
            <button className={u.btnDark} style={{ width: 42, padding: 0 }} aria-label="ส่ง"><Send size={16} /></button>
          </form>
        </section>
      </div>
    </main>
  );
}
