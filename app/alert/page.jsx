"use client";

import { useState } from "react";
import { Bell, Mail, MessageSquare, Siren, Stethoscope, TriangleAlert } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Alert, Badge, CountBadge, StatusDot } from "../components/Alert";
import { useToast } from "../components/Toast";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const Row = ({ children }) => <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>{children}</div>;
const TONES = ["neutral", "blue", "green", "amber", "red", "violet"];

export default function AlertPage() {
  const toast = useToast();
  const [tags, setTags] = useState(["เบาหวาน", "ความดันสูง", "แพ้ Penicillin", "ผู้สูงอายุ"]);
  const [mail, setMail] = useState(3);
  const [key, setKey] = useState(0);

  return (
    <main className={base.main}>
      <PageHead icon={TriangleAlert} title="Alert / Badge" desc="ข้อความแจ้งในหน้า และป้ายสถานะขนาดเล็ก" />
      <div style={{ margin: "0 0 22px", borderRadius: 16, overflow: "hidden", border: "1px solid #fde68a" }}>
        <Alert variant="banner" tone="warning" title="ระบบจะปิดปรับปรุง" actions={<button onClick={() => toast.info("บันทึกในปฏิทินแล้ว")}>เพิ่มในปฏิทิน</button>} dismissible>
          คืนวันเสาร์ 00:00–02:00 น.
        </Alert>
      </div>

      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="Alert — 4 ความหมาย" desc="แบบ soft (ค่าเริ่มต้น) ข้อผิดพลาด/คำเตือนจะถูกอ่านทันทีโดยโปรแกรมอ่านหน้าจอ"
          code={`<Alert tone="success" title="บันทึกแล้ว">รายละเอียด…</Alert>`}>
          <div style={{ display: "grid", gap: 10 }} key={key}>
            <Alert tone="info" title="ข้อมูล" dismissible>ใช้เลขอ้างอิงคำขอเพื่อติดตามสถานะได้ตลอด 24 ชั่วโมง</Alert>
            <Alert tone="success" title="บันทึกข้อมูลเรียบร้อย" dismissible>ข้อมูลผู้ป่วย HN-10231 ถูกอัปเดตเมื่อ 10:24 น.</Alert>
            <Alert tone="warning" title="ใกล้ถึงเวลานัด" dismissible>สมชาย ใจดี มีนัดตรวจเวลา 10:30 น. ห้อง 203</Alert>
            <Alert tone="error" title="บันทึกไม่สำเร็จ" dismissible>การเชื่อมต่อกับระบบ HIS ขัดข้อง กรุณาลองอีกครั้ง</Alert>
          </div>
          <button className={u.btn} style={{ justifySelf: "start" }} onClick={() => setKey(k => k + 1)}>แสดงที่ปิดไปแล้วอีกครั้ง</button>
        </Demo>

        <Demo title="Outline / Solid" desc="outline สำหรับพื้นที่ขาว • solid สำหรับเรื่องสำคัญมาก"
          code={`<Alert variant="outline" tone="info" … />\n<Alert variant="solid" tone="error" … />`}>
          <Alert variant="outline" tone="info" title="มีเวอร์ชันใหม่">รีเฟรชหน้าเพื่อใช้งานฟีเจอร์ล่าสุด</Alert>
          <Alert variant="solid" tone="error" icon={<Siren size={20} />} title="Code Blue — วอร์ด 5 เตียง 12">ทีมกู้ชีพไปยังจุดเกิดเหตุทันที</Alert>
        </Demo>

        <Demo title="Alert พร้อมปุ่ม" desc="ปุ่มแรกเป็นปุ่มหลักตามสีของ Alert"
          code={`<Alert actions={<><button>ยืนยัน</button><button>ภายหลัง</button></>} />`}>
          <Alert tone="warning" title="ผลแล็บผิดปกติ 2 รายการ" actions={<>
            <button onClick={() => toast.success("รับทราบแล้ว")}>รับทราบ</button>
            <button onClick={() => toast("เตือนอีกครั้งใน 1 ชั่วโมง")}>เตือนภายหลัง</button>
          </>}>Potassium 5.9 mmol/L และ Creatinine 2.1 mg/dL ของผู้ป่วยเตียง 8</Alert>
          <Alert tone="neutral" icon={false}>ข้อความแบบเรียบ ไม่มีไอคอน สำหรับหมายเหตุทั่วไป</Alert>
        </Demo>

        <Demo title="Badge — สีและรูปแบบ" desc="soft / solid / outline • 6 สี • 2 ขนาด"
          code={`<Badge tone="green">เสร็จสิ้น</Badge>\n<Badge tone="red" variant="solid" size="sm">ด่วน</Badge>`}>
          {["soft", "solid", "outline"].map(v => (
            <Row key={v}>{TONES.map(t => <Badge key={t} tone={t} variant={v}>{t}</Badge>)}</Row>
          ))}
          <Row>{TONES.map(t => <Badge key={t} tone={t} size="sm">{t}</Badge>)}</Row>
        </Demo>

        <Demo title="Badge สถานะ" desc="จุดสี • จุดกะพริบสำหรับสถานะสด • ไอคอน"
          code={`<Badge tone="blue" dot>ยืนยันแล้ว</Badge>\n<StatusDot status="online" />`}>
          <Row>
            <Badge tone="red" dot>รอตรวจสอบ</Badge>
            <Badge tone="blue" dot>ยืนยันแล้ว</Badge>
            <Badge tone="green" dot>เสร็จสิ้น</Badge>
            <Badge tone="neutral" dot>ยกเลิก</Badge>
          </Row>
          <Row>
            <StatusDot status="online" /><StatusDot status="busy" /><StatusDot status="away" /><StatusDot status="offline" />
          </Row>
          <Row>
            <Badge tone="violet" icon={<Stethoscope size={13} />}>แพทย์</Badge>
            <Badge tone="red" variant="solid" size="sm">ด่วน</Badge>
            <Badge tone="amber" variant="outline">VIP</Badge>
          </Row>
        </Demo>

        <Demo title="Badge ลบได้ (Tag)" desc="กด ✕ เพื่อลบ เหมาะกับตัวกรองหรือแท็กผู้ป่วย"
          code={`<Badge onRemove={() => remove(tag)}>{tag}</Badge>`}>
          <Row>
            {tags.map(t => <Badge key={t} tone={t.startsWith("แพ้") ? "red" : "blue"} onRemove={() => setTags(x => x.filter(y => y !== t))}>{t}</Badge>)}
            {!tags.length && <button className={`${u.btn} ${u.btnSm}`} onClick={() => setTags(["เบาหวาน", "ความดันสูง", "แพ้ Penicillin", "ผู้สูงอายุ"])}>คืนค่า</button>}
          </Row>
        </Demo>

        <Demo title="Count Badge" desc="ตัวเลขบนไอคอน • เกิน 99 แสดง 99+ • แบบจุด"
          code={`<CountBadge count={3}><button>…</button></CountBadge>\n<CountBadge dot>…</CountBadge>`}>
          <Row>
            <CountBadge count={mail}><button className={u.btn} onClick={() => setMail(m => m + 1)}><Mail size={16} />อีเมล</button></CountBadge>
            <CountBadge count={128} tone="blue"><button className={u.icon} aria-label="ข้อความ"><MessageSquare size={18} /></button></CountBadge>
            <CountBadge dot><button className={u.icon} aria-label="การแจ้งเตือน"><Bell size={18} /></button></CountBadge>
            <button className={`${u.btn} ${u.btnSm}`} onClick={() => setMail(0)}>อ่านทั้งหมด</button>
          </Row>
        </Demo>
      </div>
    </main>
  );
}
