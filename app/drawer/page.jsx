"use client";

import { useRef, useState } from "react";
import { Filter, PanelRight, PanelLeft, PanelBottom, Pill, UserRound } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Drawer from "../components/Drawer";
import { Button } from "../components/Button";
import { Input, NumberInput, Textarea } from "../components/Input";
import { Avatar } from "../components/Avatar";
import { Badge } from "../components/Alert";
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
const Line = ({ k, v }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--line-soft)" }}>
    <span style={{ color: "var(--muted)" }}>{k}</span><strong style={{ fontWeight: 500, textAlign: "end" }}>{v}</strong>
  </div>
);

export default function DrawerPage() {
  const toast = useToast();
  const [open, setOpen] = useState(null);
  const [size, setSize] = useState("md");
  const [sys, setSys] = useState(128);
  const nameRef = useRef(null);
  const close = () => setOpen(null);

  return (
    <main className={base.main}>
      <PageHead icon={PanelRight} title="Drawer" desc="แผงเลื่อนจากขอบจอ สำหรับรายละเอียด ฟอร์ม และตัวกรอง" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="รายละเอียดผู้ป่วย (ขวา)" desc="ค่าเริ่มต้น side=right • Esc / คลิกพื้นหลัง / ปุ่ม ✕ เพื่อปิด • โฟกัสกลับไปที่ปุ่มเดิม"
          code={`<Drawer open={open} onClose={close} title="สมชาย ใจดี" description="HN-10231 • วอร์ด 5 เตียง 8"\n  footer={<Button onClick={close}>ปิด</Button>}>…</Drawer>`}>
          <Button variant="primary" iconStart={<UserRound size={17} />} onClick={() => setOpen("patient")}>เปิดข้อมูลผู้ป่วย</Button>
        </Demo>

        <Demo title="ฟอร์มบันทึก (ซ้าย)" desc="side=left • initialFocus กำหนดช่องที่จะโฟกัสเมื่อเปิด • footer ติดด้านล่าง"
          code={`<Drawer side="left" initialFocus={nameRef} footer={<>…</>}>\n  <Input ref={nameRef} … />\n</Drawer>`}>
          <Button variant="outline" iconStart={<PanelLeft size={17} />} onClick={() => setOpen("form")}>บันทึกสัญญาณชีพ</Button>
        </Demo>

        <Demo title="Bottom sheet" desc="side=bottom เหมาะกับมือถือ • ตัวกรองรายการ"
          code={`<Drawer side="bottom" size="sm" title="ตัวกรอง">…</Drawer>`}>
          <Button variant="outline" iconStart={<PanelBottom size={17} />} onClick={() => setOpen("bottom")}>เปิดตัวกรองด้านล่าง</Button>
        </Demo>

        <Demo title="ขนาด" desc="sm 360px • md 480px • lg 680px • full เต็มจอ"
          code={`<Drawer size="sm|md|lg|full" …/>`}>
          {["sm", "md", "lg", "full"].map(sz => (
            <Button key={sz} size="sm" variant="ghost" onClick={() => { setSize(sz); setOpen("size"); }}>{sz}</Button>
          ))}
        </Demo>
      </div>

      <Drawer open={open === "patient"} onClose={close} title="สมชาย ใจดี" description="HN-10231 • วอร์ดอายุรกรรม 5 เตียง 8"
        footer={<>
          <Button variant="outline" onClick={close}>ปิด</Button>
          <Button variant="primary" onClick={() => { toast.success("ส่งต่อเวรเรียบร้อย"); close(); }}>ส่งต่อเวร</Button>
        </>}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <Avatar name="สมชาย ใจดี" size="lg" />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Badge tone="red" size="sm">แพ้ Penicillin</Badge><Badge tone="amber" size="sm">Fall risk</Badge><Badge tone="blue" size="sm">NEWS 3</Badge>
          </div>
        </div>
        <Line k="อายุ" v="67 ปี" />
        <Line k="การวินิจฉัย" v="Community-acquired pneumonia" />
        <Line k="แพทย์เจ้าของไข้" v="นพ.เกียรติศักดิ์ ใจกล้า" />
        <Line k="สัญญาณชีพล่าสุด" v="BP 138/86 • PR 92 • T 37.8 °C" />
        <Line k="SpO₂" v="96% (O₂ cannula 3 L/min)" />
        <h3 style={{ fontSize: ".95rem", fontWeight: 600, margin: "18px 0 6px", display: "flex", gap: 6, alignItems: "center" }}><Pill size={16} />ยาที่ต้องให้รอบถัดไป</h3>
        <Line k="12:00" v="Ceftriaxone 2 g IV" />
        <Line k="14:00" v="Paracetamol 500 mg PO prn" />
      </Drawer>

      <Drawer open={open === "form"} onClose={close} side="left" initialFocus={nameRef} title="บันทึกสัญญาณชีพ" description="รอบ 14:00 น."
        footer={<>
          <Button variant="outline" onClick={close}>ยกเลิก</Button>
          <Button variant="primary" onClick={() => { toast.success(`บันทึก BP ${sys} mmHg แล้ว`); close(); }}>บันทึก</Button>
        </>}>
        <div style={{ display: "grid", gap: 14 }}>
          <Input ref={nameRef} label="ผู้ป่วย (HN)" defaultValue="HN-10231" required />
          <NumberInput label="ความดันซิสโตลิก" unit="mmHg" min={50} max={250} value={sys} onChange={setSys} />
          <NumberInput label="อุณหภูมิ" unit="°C" step={0.1} min={34} max={42} defaultValue={37.0} />
          <Textarea label="หมายเหตุ" autoResize maxLength={200} placeholder="อาการทั่วไป ความเจ็บปวด…" />
        </div>
      </Drawer>

      <Drawer open={open === "bottom"} onClose={close} side="bottom" size="sm" title="ตัวกรองผู้ป่วย"
        footer={<><Button variant="ghost" onClick={close}>ล้าง</Button><Button variant="primary" iconStart={<Filter size={17} />} onClick={close}>ใช้ตัวกรอง</Button></>}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["ทั้งหมด", "รอให้ยา", "มีไข้", "Fall risk", "NPO", "รอจำหน่าย"].map(t => <Button key={t} size="sm" variant="outline">{t}</Button>)}
        </div>
      </Drawer>

      <Drawer open={open === "size"} onClose={close} size={size} title={`ขนาด ${size}`} description="ปรับขนาดแผงตามปริมาณเนื้อหา">
        <p>แผงขนาด <strong>{size}</strong> — บนหน้าจอมือถือ (≤ 640px) แผงด้านข้างจะขยายเต็มความกว้างโดยอัตโนมัติ</p>
      </Drawer>
    </main>
  );
}
