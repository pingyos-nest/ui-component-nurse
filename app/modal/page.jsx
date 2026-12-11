"use client";

import { useState } from "react";
import { AppWindow, CircleCheck, Trash2 } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { Badge } from "../components/Alert";
import { ProgressBar } from "../components/Progress";
import PageHead from "../page-head";
import Modal, { ModalButton, useConfirm } from "../components/Modal";
import DatePicker, { formatThai } from "../components/DatePicker";

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div>
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

export default function ModalPage() {
  const confirm = useConfirm();
  const [open, setOpen] = useState(null);
  const [log, setLog] = useState("");
  const [form, setForm] = useState({ name: "", date: "", note: "" });
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState(0);
  const close = () => setOpen(null);

  async function askDelete() {
    const ok = await confirm({ tone: "danger", title: "ลบนัดหมายนี้?", message: "นัดหมาย A1031 ของ สมชาย ใจดี จะถูกลบถาวร และไม่สามารถกู้คืนได้", confirmText: "ลบนัดหมาย" });
    setLog(ok ? "ผลลัพธ์: ยืนยันลบ ✓" : "ผลลัพธ์: ยกเลิก");
  }
  async function askInfo() {
    const ok = await confirm({ title: "ส่งแบบประเมินให้ผู้ป่วย?", message: "ระบบจะส่ง SMS ไปยังผู้ป่วย 24 รายที่มารับบริการวันนี้" , confirmText: "ส่งเลย" });
    setLog(ok ? "ผลลัพธ์: ส่งแบบประเมินแล้ว ✓" : "ผลลัพธ์: ยกเลิก");
  }
  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.date) return setErr("กรุณากรอกชื่อและเลือกวันที่");
    setLog(`บันทึก: ${form.name} – ${formatThai(form.date)}`); setForm({ name: "", date: "", note: "" }); setErr(""); close();
  }
  function startLoading() {
    setOpen("loading"); setProgress(0);
    const t = setInterval(() => setProgress(p => { if (p >= 100) { clearInterval(t); setTimeout(() => setOpen("success"), 300); return 100; } return p + 10; }), 180);
  }

  return (
    <main className={base.main}>
      <PageHead icon={AppWindow} title="Modal" desc="หน้าต่างซ้อนบน <dialog> ปิดด้วย Esc / คลิกพื้นหลัง / ปุ่ม ✕ • บนมือถือจะเลื่อนขึ้นจากด้านล่าง" />
      {log && <p role="status" style={{ marginBottom: 16 }}><Badge tone="blue" dot>{log}</Badge></p>}

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="ขนาด" desc="sm / md / lg / full"
          code={`<Modal open={open} onClose={close} size="lg" title="…">…</Modal>`}>
          {["sm", "md", "lg", "full"].map(sz => <button key={sz} className={u.btn} onClick={() => setOpen(sz)}>{sz}</button>)}
        </Demo>

        <Demo title="ยืนยันการทำงาน" desc="เรียกแบบ await ได้ ไม่ต้องจัดการ state เอง"
          code={`const confirm = useConfirm();\nconst ok = await confirm({ tone: "danger", title: "ลบ?" });`}>
          <button className={u.btn} style={{ color: "#be123c" }} onClick={askDelete}><Trash2 size={16} />ลบนัดหมาย</button>
          <button className={u.btn} onClick={askInfo}>ส่งแบบประเมิน</button>
        </Demo>

        <Demo title="ฟอร์มในหน้าต่าง" desc="มี Date Picker และตรวจข้อมูลก่อนบันทึก"
          code={`<Modal title="เพิ่มนัดหมาย" footer={<…ปุ่มบันทึก/>}>\n  <form id="f" onSubmit={submit}>…</form>\n</Modal>`}>
          <button className={u.btnDark} onClick={() => setOpen("form")}>เพิ่มนัดหมาย</button>
        </Demo>

        <Demo title="Drawer (แผงด้านข้าง)" desc="เลื่อนออกจากด้านขวา เหมาะกับรายละเอียดหรือตัวกรอง"
          code={`<Modal variant="drawer" title="รายละเอียด">…</Modal>`}>
          <button className={u.btn} onClick={() => setOpen("drawer")}>เปิด Drawer</button>
        </Demo>

        <Demo title="ห้ามปิดระหว่างทำงาน" desc="dismissible={false} — ปิดด้วย Esc หรือคลิกพื้นหลังไม่ได้"
          code={`<Modal dismissible={false} title="กำลังบันทึก…">…</Modal>`}>
          <button className={u.btn} onClick={startLoading}>จำลองการอัปโหลด</button>
        </Demo>

        <Demo title="เนื้อหายาว" desc="ส่วนหัวและปุ่มด้านล่างอยู่กับที่ เนื้อหาเลื่อนได้"
          code={`<Modal title="ข้อตกลง" footer={…}>{longText}</Modal>`}>
          <button className={u.btn} onClick={() => setOpen("long")}>ข้อตกลงการใช้งาน</button>
        </Demo>
      </div>

      {["sm", "md", "lg", "full"].map(sz => (
        <Modal key={sz} open={open === sz} onClose={close} size={sz} title={`Modal ขนาด ${sz}`} description="ตัวอย่างเนื้อหาในหน้าต่าง"
          footer={<><ModalButton onClick={close}>ยกเลิก</ModalButton><ModalButton variant="primary" onClick={close}>ตกลง</ModalButton></>}>
          <p>กด Esc, คลิกพื้นหลัง หรือปุ่ม ✕ เพื่อปิด โฟกัสจะถูกจำกัดอยู่ในหน้าต่างนี้จนกว่าจะปิด</p>
        </Modal>
      ))}

      <Modal open={open === "form"} onClose={close} title="เพิ่มนัดหมาย" description="กรอกข้อมูลผู้รับบริการ"
        footer={<><ModalButton onClick={close}>ยกเลิก</ModalButton><ModalButton variant="primary" type="submit" form="modal-form">บันทึก</ModalButton></>}>
        <form id="modal-form" className={u.form} onSubmit={submit}>
          <label className={u.field}>ชื่อผู้รับบริการ<input autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <DatePicker label="วันนัด" required value={form.date} onChange={d => setForm({ ...form, date: d })} />
          <label className={u.field}>หมายเหตุ<textarea rows={3} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></label>
          {err && <p role="alert" style={{ color: "#be123c", fontSize: ".85rem" }}>{err}</p>}
        </form>
      </Modal>

      <Modal open={open === "drawer"} onClose={close} variant="drawer" title="สมชาย ใจดี" description="HN-10231 · อายุรกรรม"
        footer={<ModalButton variant="primary" onClick={close}>ปิด</ModalButton>}>
        <dl style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: "12px 16px", margin: 0 }}>
          {[["อายุ", "54 ปี"], ["กรุ๊ปเลือด", "O+"], ["แพ้ยา", "Penicillin"], ["ความดัน", "138/86 mmHg"], ["ชีพจร", "82 ครั้ง/นาที"], ["นัดถัดไป", "16 ธ.ค. 2569"]].map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}><dt className={u.muted}>{k}</dt><dd style={{ margin: 0, fontWeight: 500 }}>{v}</dd></div>
          ))}
        </dl>
      </Modal>

      <Modal open={open === "loading"} dismissible={false} size="sm" title="กำลังอัปโหลดเอกสาร…" description="กรุณาอย่าปิดหน้าต่างนี้">
        <ProgressBar value={progress} />
        <p className={`${u.small} ${u.muted}`} style={{ marginTop: 8, textAlign: "end" }}>{progress}%</p>
      </Modal>
      <Modal open={open === "success"} onClose={close} size="sm" icon={<CircleCheck size={22} />} tone="success" title="อัปโหลดสำเร็จ" description="เอกสาร 3 ไฟล์ถูกบันทึกเรียบร้อยแล้ว"
        footer={<ModalButton variant="primary" onClick={close} autoFocus>เรียบร้อย</ModalButton>} />

      <Modal open={open === "long"} onClose={close} title="ข้อตกลงการใช้งาน"
        footer={<><ModalButton onClick={close}>ไม่ยอมรับ</ModalButton><ModalButton variant="primary" onClick={() => { setLog("ยอมรับข้อตกลงแล้ว ✓"); close(); }}>ยอมรับ</ModalButton></>}>
        {Array.from({ length: 12 }, (_, i) => <p key={i} style={{ marginBottom: 12 }}><strong>ข้อ {i + 1}.</strong> ผู้ใช้งานต้องรักษาความลับของข้อมูลผู้ป่วย ใช้ระบบเพื่อการปฏิบัติงานเท่านั้น และแจ้งผู้ดูแลระบบทันทีเมื่อพบการเข้าถึงโดยไม่ได้รับอนุญาต</p>)}
      </Modal>
    </main>
  );
}
