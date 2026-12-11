"use client";

import { useState } from "react";
import { Hash, Mail, Phone, Search, TextCursorInput, User } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Input, NumberInput, PasswordInput, Textarea } from "../components/Input";
import { Button } from "../components/Button";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

export default function InputPage() {
  const [hn, setHn] = useState("");
  const [q, setQ] = useState("สมชาย");
  const [note, setNote] = useState("");
  const [sys, setSys] = useState(120);
  const [dia, setDia] = useState(80);
  const [temp, setTemp] = useState(37.2);
  const hnErr = hn && !/^HN-\d{5}$/.test(hn) ? "รูปแบบต้องเป็น HN-XXXXX (ตัวเลข 5 หลัก)" : "";

  return (
    <main className={base.main}>
      <PageHead icon={TextCursorInput} title="Input" desc="ช่องกรอกข้อความ ตัวเลข รหัสผ่าน และข้อความหลายบรรทัด" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="Input พื้นฐาน" desc="label, hint, required และไอคอนนำหน้า/ต่อท้าย"
          code={`<Input label="ชื่อ-นามสกุลผู้ป่วย" required prefix={<User size={16} />} hint="ตามบัตรประชาชน" />`}>
          <Input label="ชื่อ-นามสกุลผู้ป่วย" required prefix={<User size={16} />} placeholder="เช่น สมชาย ใจดี" hint="ตามบัตรประชาชน" />
          <Input label="เบอร์ติดต่อญาติ" type="tel" prefix={<Phone size={16} />} placeholder="08X-XXX-XXXX" autoComplete="tel" />
          <Input label="อีเมล" type="email" prefix={<Mail size={16} />} suffix="@hospital.go.th" placeholder="nurse.name" />
        </Demo>

        <Demo title="ข้อผิดพลาด (validation)" desc="error ตั้ง aria-invalid และเชื่อมข้อความด้วย aria-describedby"
          code={`<Input label="HN" value={hn} onChange={setHn}\n  error={valid ? "" : "รูปแบบต้องเป็น HN-XXXXX"} />`}>
          <Input label="เลขประจำตัวผู้ป่วย (HN)" required prefix={<Hash size={16} />} placeholder="HN-10231" value={hn} onChange={setHn} error={hnErr} hint="พิมพ์ HN-10231 เพื่อให้ผ่าน" />
          <Input label="ห้อง/เตียง" defaultValue="วอร์ด 5 / เตียง 12" disabled hint="กำหนดโดยระบบ ADT" />
        </Demo>

        <Demo title="ค้นหา & ล้างค่า" desc="clearable แสดงปุ่ม ✕ เมื่อมีข้อความ • 3 ขนาด"
          code={`<Input clearable size="sm|md|lg" prefix={<Search size={16} />} value={q} onChange={setQ} />`}>
          <Input aria-label="ค้นหาผู้ป่วย" type="search" size="sm" clearable prefix={<Search size={15} />} placeholder="ค้นหา (sm)" />
          <Input label="ค้นหาผู้ป่วย" type="search" clearable prefix={<Search size={16} />} value={q} onChange={setQ} placeholder="ชื่อ หรือ HN" />
          <Input aria-label="ค้นหาผู้ป่วย" type="search" size="lg" clearable prefix={<Search size={18} />} placeholder="ค้นหา (lg)" />
        </Demo>

        <Demo title="PasswordInput" desc="ปุ่มแสดง/ซ่อนรหัสผ่าน (aria-pressed)"
          code={`<PasswordInput label="รหัสผ่าน" autoComplete="current-password" />`}>
          <Input label="รหัสพนักงาน" defaultValue="RN-04521" autoComplete="username" />
          <PasswordInput label="รหัสผ่าน" required autoComplete="current-password" hint="อย่างน้อย 8 ตัวอักษร" />
          <Button variant="primary" fullWidth>เข้าสู่ระบบ</Button>
        </Demo>

        <Demo title="NumberInput — สัญญาณชีพ" desc="ปุ่ม − / + • ลูกศรขึ้น/ลง (Shift = ×10) • Home/End = min/max • หน่วยต่อท้าย"
          code={`<NumberInput label="ความดันซิสโตลิก" unit="mmHg" min={50} max={250}\n  value={sys} onChange={setSys} />\n<NumberInput label="อุณหภูมิ" unit="°C" step={0.1} min={34} max={42} />`}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
            <NumberInput label="ความดันซิสโตลิก" unit="mmHg" min={50} max={250} value={sys} onChange={setSys}
              error={sys != null && sys >= 180 ? "สูงวิกฤต — แจ้งแพทย์" : ""} />
            <NumberInput label="ความดันไดแอสโตลิก" unit="mmHg" min={30} max={150} value={dia} onChange={setDia} />
            <NumberInput label="อุณหภูมิร่างกาย" unit="°C" step={0.1} min={34} max={42} value={temp} onChange={setTemp}
              hint={temp >= 37.5 ? "มีไข้" : "ปกติ"} />
            <NumberInput label="ชีพจร" unit="ครั้ง/นาที" min={20} max={220} defaultValue={78} size="sm" />
          </div>
          <p className={`${u.small} ${u.muted}`} aria-live="polite">BP: {sys ?? "–"}/{dia ?? "–"} mmHg • T: {temp ?? "–"} °C</p>
        </Demo>

        <Demo title="Textarea" desc="autoResize ขยายตามเนื้อหา • maxLength พร้อมตัวนับ"
          code={`<Textarea label="บันทึกทางการพยาบาล" autoResize maxLength={300} value={note} onChange={setNote} />`}>
          <Textarea label="บันทึกทางการพยาบาล (Focus charting)" autoResize maxLength={300} value={note} onChange={setNote}
            placeholder="D: … A: … R: …" hint="ขยายความสูงอัตโนมัติ" />
          <Textarea label="หมายเหตุการแพ้ยา" rows={2} required error="กรุณาระบุ หรือพิมพ์ “ไม่มี”" />
        </Demo>
      </div>
    </main>
  );
}
