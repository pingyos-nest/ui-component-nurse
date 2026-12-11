"use client";

import { Bold, Copy, Download, Info, Italic, MessageSquareText, Pencil, Printer, Share2, Trash2, Underline } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Tooltip, { TooltipCard } from "../components/Tooltip";
import { Badge } from "../components/Alert";
import { useToast } from "../components/Toast";

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 16, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const Row = ({ children }) => <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>{children}</div>;

export default function TooltipPage() {
  const toast = useToast();
  return (
    <main className={base.main}>
      <PageHead icon={MessageSquareText} title="Tooltip" desc="คำอธิบายสั้นเมื่อชี้เมาส์หรือกด Tab • กด Esc เพื่อซ่อน • พลิกด้านเองเมื่อที่ไม่พอ" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="ตำแหน่ง" desc="top / bottom / left / right"
          code={`<Tooltip content="ด้านบน" placement="top"><button>…</button></Tooltip>`}>
          <Row>
            {[["top", "ด้านบน"], ["bottom", "ด้านล่าง"], ["left", "ด้านซ้าย"], ["right", "ด้านขวา"]].map(([p, l]) => (
              <Tooltip key={p} content={`แสดง${l}`} placement={p}><button className={u.btn}>{l}</button></Tooltip>
            ))}
          </Row>
        </Demo>

        <Demo title="ปุ่มไอคอน + คีย์ลัด" desc="ปุ่มที่มีแค่ไอคอนควรมี Tooltip บอกความหมายเสมอ"
          code={`<Tooltip content="ตัวหนา" shortcut="⌘B"><button aria-label="ตัวหนา">…</button></Tooltip>`}>
          <Row>
            <div style={{ display: "flex", gap: 2, padding: 4, borderRadius: 12, border: "1px solid var(--line)" }}>
              {[[Bold, "ตัวหนา", "⌘B"], [Italic, "ตัวเอียง", "⌘I"], [Underline, "ขีดเส้นใต้", "⌘U"]].map(([I, l, k]) => (
                <Tooltip key={l} content={l} shortcut={k}><button className={u.icon} aria-label={l}><I size={17} /></button></Tooltip>
              ))}
            </div>
            <div style={{ display: "flex", gap: 2 }}>
              {[[Pencil, "แก้ไข"], [Copy, "ทำสำเนา", "⌘D"], [Printer, "พิมพ์", "⌘P"], [Download, "ดาวน์โหลด"], [Share2, "แชร์"]].map(([I, l, k]) => (
                <Tooltip key={l} content={l} shortcut={k} placement="bottom"><button className={u.icon} aria-label={l} onClick={() => toast(l)}><I size={17} /></button></Tooltip>
              ))}
              <Tooltip content="ลบถาวร ไม่สามารถกู้คืนได้" placement="bottom"><button className={u.icon} aria-label="ลบ" style={{ color: "#e11d48" }}><Trash2 size={17} /></button></Tooltip>
            </div>
          </Row>
        </Demo>

        <Demo title="แบบสว่าง + เนื้อหาหลายบรรทัด" desc="variant=&quot;light&quot; • ใช้ TooltipCard สำหรับหัวข้อ + คำอธิบาย"
          code={`<Tooltip variant="light" content={<TooltipCard title="HbA1c">ค่าเฉลี่ยน้ำตาล…</TooltipCard>}>`}>
          <Row>
            <span>HbA1c 7.1%</span>
            <Tooltip variant="light" placement="right" content={<TooltipCard title="HbA1c (น้ำตาลสะสม)">ค่าเฉลี่ยระดับน้ำตาลในเลือดช่วง 2–3 เดือน ค่าปกติไม่เกิน 6.5%</TooltipCard>}>
              <button className={u.icon} aria-label="ข้อมูลเพิ่มเติมเกี่ยวกับ HbA1c" style={{ width: 28, height: 28 }}><Info size={16} /></button>
            </Tooltip>
          </Row>
          <Row>
            <Tooltip content={<TooltipCard title="ยืนยันแล้ว">เจ้าหน้าที่ตรวจสอบและยืนยันนัดหมายเมื่อ 9 ธ.ค. 10:24 น.</TooltipCard>}>
              <span tabIndex={0} style={{ borderRadius: 99 }}><Badge tone="blue" dot>ยืนยันแล้ว</Badge></span>
            </Tooltip>
            <Tooltip content={<TooltipCard title="รอตรวจสอบ">ส่งคำขอแล้ว รอเจ้าหน้าที่ภายใน 1 วันทำการ</TooltipCard>}>
              <span tabIndex={0} style={{ borderRadius: 99 }}><Badge tone="red" dot>รอตรวจสอบ</Badge></span>
            </Tooltip>
          </Row>
        </Demo>

        <Demo title="ข้อความถูกตัด / ปุ่มที่กดไม่ได้" desc="แสดงชื่อเต็มเมื่อข้อความยาวเกิน • อธิบายเหตุผลที่ปุ่มกดไม่ได้"
          code={`<Tooltip content={fullName}><span className="truncate">…</span></Tooltip>\n<Tooltip content="เหตุผล"><span tabIndex={0}><button disabled/></span></Tooltip>`}>
          <Tooltip content="แบบฟอร์มคัดกรองผู้ป่วยโรคเรื้อรังประจำปี 2569 ฉบับปรับปรุงครั้งที่ 3.pdf">
            <span tabIndex={0} style={{ display: "block", maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", padding: "8px 12px", border: "1px solid var(--line)", borderRadius: 12 }}>
              แบบฟอร์มคัดกรองผู้ป่วยโรคเรื้อรังประจำปี 2569 ฉบับปรับปรุงครั้งที่ 3.pdf
            </span>
          </Tooltip>
          <Tooltip content="ต้องได้รับสิทธิ์ผู้ดูแลระบบก่อน">
            <span tabIndex={0} style={{ justifySelf: "start", borderRadius: 99 }}><button className={u.btnDark} disabled style={{ opacity: .4, pointerEvents: "none" }}>ส่งออกข้อมูลทั้งหมด</button></span>
          </Tooltip>
        </Demo>
      </div>
    </main>
  );
}
