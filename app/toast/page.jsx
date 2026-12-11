"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { useToast } from "../components/Toast";

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div>
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const wait = (ms, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error("timeout")) : res(24)), ms));

export default function ToastPage() {
  const toast = useToast();
  const [items, setItems] = useState(["นัดหมาย A1031", "นัดหมาย A1030", "นัดหมาย A1029"]);

  function remove(name) {
    const idx = items.indexOf(name);
    setItems(xs => xs.filter(x => x !== name));
    toast(`ลบ “${name}” แล้ว`, { action: { label: "เลิกทำ", onClick: () => setItems(xs => { const n = [...xs]; n.splice(idx, 0, name); return n; }) }, duration: 6000 });
  }

  return (
    <main className={base.main}>
      <PageHead icon={Bell} title="Toast" desc="การ์ดแจ้งเตือนซ้อนกันมุมจอ • ชี้เมาส์ที่กองเพื่อกางดูทั้งหมดและหยุดเวลา • เก็บสูงสุด 5 รายการ" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="ประเภท" desc="สีและไอคอนตามความหมาย ข้อผิดพลาดแสดงนานกว่า (6 วินาที)"
          code={`toast.success("บันทึกแล้ว", { description: "…" })\ntoast.error / toast.warning / toast.info / toast(…)`}>
          <button className={u.btn} onClick={() => toast.success("บันทึกข้อมูลแล้ว", { description: "ข้อมูลผู้ป่วย HN-10231 ถูกอัปเดต" })}>สำเร็จ</button>
          <button className={u.btn} onClick={() => toast.error("บันทึกไม่สำเร็จ", { description: "การเชื่อมต่อขัดข้อง กรุณาลองอีกครั้ง" })}>ผิดพลาด</button>
          <button className={u.btn} onClick={() => toast.warning("ใกล้ถึงเวลานัด", { description: "สมชาย ใจดี นัดเวลา 10:30 น." })}>คำเตือน</button>
          <button className={u.btn} onClick={() => toast.info("มีอัปเดตระบบใหม่", { description: "รีเฟรชหน้าเพื่อใช้งานเวอร์ชันล่าสุด" })}>ข้อมูล</button>
          <button className={u.btn} onClick={() => toast("คัดลอกลิงก์แล้ว")}>ทั่วไป</button>
        </Demo>

        <Demo title="ปุ่มเลิกทำ (Undo)" desc="ลบรายการแล้วกด “เลิกทำ” เพื่อกู้คืนตำแหน่งเดิม"
          code={`toast("ลบแล้ว", { action: { label: "เลิกทำ", onClick: restore } })`}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, width: "100%", display: "grid", gap: 6 }}>
            {items.map(x => (
              <li key={x} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", border: "1px solid var(--line)", borderRadius: 12 }}>
                {x}<button className={`${u.btn} ${u.btnSm}`} style={{ color: "#be123c" }} onClick={() => remove(x)}>ลบ</button>
              </li>
            ))}
            {!items.length && <li className={u.muted}>ไม่มีรายการ</li>}
          </ul>
        </Demo>

        <Demo title="Promise / กำลังโหลด" desc="แสดง loading แล้วเปลี่ยนเป็นสำเร็จหรือผิดพลาดเองอัตโนมัติ"
          code={`toast.promise(save(), {\n  loading: "กำลังส่ง…", success: n => \`ส่ง \${n} ราย\`, error: "ส่งไม่สำเร็จ" })`}>
          <button className={u.btnDark} onClick={() => toast.promise(wait(1800), { loading: "กำลังส่งแบบประเมิน…", success: n => `ส่งแบบประเมินให้ ${n} รายแล้ว`, error: "ส่งไม่สำเร็จ" }).catch(() => {})}>ส่ง (สำเร็จ)</button>
          <button className={u.btn} onClick={() => toast.promise(wait(1800, true), { loading: "กำลังเชื่อมต่อเครื่องพิมพ์…", success: "พิมพ์แล้ว", error: e => `พิมพ์ไม่สำเร็จ (${e.message})` }).catch(() => {})}>พิมพ์ (ล้มเหลว)</button>
        </Demo>

        <Demo title="ควบคุมเอง" desc="ตั้งระยะเวลา แสดงค้างไว้ หรือปิดทั้งหมด"
          code={`const id = toast.info("…", { duration: Infinity })\ntoast.dismiss(id) // หรือ toast.dismiss() ปิดทั้งหมด`}>
          <button className={u.btn} onClick={() => toast.info("แสดง 10 วินาที", { duration: 10000 })}>10 วินาที</button>
          <button className={u.btn} onClick={() => toast.warning("ค้างไว้จนกว่าจะปิด", { duration: Infinity, description: "กด ✕ เพื่อปิด" })}>ค้างไว้</button>
          <button className={u.btn} onClick={() => ["หนึ่ง", "สอง", "สาม", "สี่", "ห้า"].forEach((n, i) => setTimeout(() => toast(`แจ้งเตือนที่ ${n}`), i * 150))}>ยิง 5 รายการ</button>
          <button className={u.btn} onClick={() => toast.dismiss()}>ปิดทั้งหมด</button>
        </Demo>
      </div>
    </main>
  );
}
