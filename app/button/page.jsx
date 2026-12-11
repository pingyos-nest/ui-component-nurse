"use client";

import { useState } from "react";
import { ArrowRight, Download, LayoutGrid, List, MousePointerClick, Pencil, Plus, Printer, Save, Send, Trash2, UserPlus } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Button, ButtonGroup, IconButton } from "../components/Button";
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
const VARIANTS = ["primary", "secondary", "outline", "ghost", "danger"];

export default function ButtonPage() {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState("list");

  function save() {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success("บันทึกสัญญาณชีพ HN-10231 แล้ว"); }, 1600);
  }

  return (
    <main className={base.main}>
      <PageHead icon={MousePointerClick} title="Button" desc="ปุ่มกดสำหรับการกระทำหลัก รอง และปุ่มไอคอน" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="รูปแบบ (variant)" desc="primary สำหรับการกระทำหลัก 1 ปุ่มต่อหน้าจอ • danger สำหรับการลบ/ยกเลิก"
          code={`<Button variant="primary">บันทึก</Button>\n<Button variant="outline">ยกเลิก</Button>\n<Button variant="danger">ลบรายการ</Button>`}>
          <Row>
            <Button variant="primary">บันทึก</Button>
            <Button variant="secondary">ส่งต่อแพทย์</Button>
            <Button variant="outline">ยกเลิก</Button>
            <Button variant="ghost">ดูประวัติ</Button>
            <Button variant="danger">ลบรายการ</Button>
          </Row>
          <Row>{VARIANTS.map(v => <Button key={v} variant={v} disabled>{v}</Button>)}</Row>
        </Demo>

        <Demo title="ขนาด" desc="sm 34px • md 42px (ค่าเริ่มต้น) • lg 50px"
          code={`<Button size="sm">…</Button>\n<Button size="lg">…</Button>`}>
          <Row>
            <Button size="sm" variant="primary">เล็ก</Button>
            <Button size="md" variant="primary">กลาง</Button>
            <Button size="lg" variant="primary">ใหญ่</Button>
          </Row>
        </Demo>

        <Demo title="ไอคอน" desc="iconStart / iconEnd ซ่อนจากโปรแกรมอ่านหน้าจอโดยอัตโนมัติ"
          code={`<Button iconStart={<Plus size={17} />}>รับผู้ป่วยใหม่</Button>\n<Button iconEnd={<ArrowRight size={17} />}>ถัดไป</Button>`}>
          <Row>
            <Button variant="primary" iconStart={<UserPlus size={17} />}>รับผู้ป่วยใหม่</Button>
            <Button variant="outline" iconStart={<Printer size={17} />}>พิมพ์ใบสั่งยา</Button>
            <Button variant="secondary" iconEnd={<ArrowRight size={17} />}>ขั้นตอนถัดไป</Button>
          </Row>
        </Demo>

        <Demo title="กำลังโหลด" desc="แสดง spinner, aria-busy และปิดการกดซ้ำระหว่างบันทึก"
          code={`<Button loading={saving} onClick={save} iconStart={<Save size={17} />}>\n  {saving ? "กำลังบันทึก…" : "บันทึกสัญญาณชีพ"}\n</Button>`}>
          <Row>
            <Button variant="primary" loading={saving} onClick={save} iconStart={<Save size={17} />}>{saving ? "กำลังบันทึก…" : "บันทึกสัญญาณชีพ"}</Button>
            <Button variant="outline" loading>กำลังซิงก์ HIS</Button>
          </Row>
        </Demo>

        <Demo title="ปุ่มลิงก์ & เต็มความกว้าง" desc="ส่ง href จะใช้ next/link อัตโนมัติ • fullWidth สำหรับฟอร์มบนมือถือ"
          code={`<Button href="/alert" variant="outline">ไปหน้า Alert</Button>\n<Button fullWidth variant="primary">เข้าสู่ระบบ</Button>`}>
          <Row>
            <Button href="/alert" variant="outline" iconEnd={<ArrowRight size={17} />}>ไปหน้า Alert</Button>
            <Button as="a" href="#" variant="ghost" iconStart={<Download size={17} />}>ดาวน์โหลดแบบฟอร์ม</Button>
          </Row>
          <Button fullWidth variant="primary" iconEnd={<Send size={17} />}>ส่งรายงานเวร</Button>
        </Demo>

        <Demo title="IconButton" desc="ต้องมี aria-label เสมอ (ใช้เป็น tooltip ด้วย) • circle / rounded"
          code={`<IconButton aria-label="แก้ไข" icon={<Pencil size={17} />} />\n<IconButton aria-label="ลบ" variant="danger" shape="rounded" … />`}>
          <Row>
            <IconButton aria-label="แก้ไขบันทึก" icon={<Pencil size={17} />} />
            <IconButton aria-label="พิมพ์" variant="outline" icon={<Printer size={17} />} />
            <IconButton aria-label="เพิ่มรายการ" variant="primary" icon={<Plus size={17} />} />
            <IconButton aria-label="ลบรายการ" variant="danger" shape="rounded" icon={<Trash2 size={17} />} />
            <IconButton aria-label="เพิ่ม" size="sm" variant="secondary" icon={<Plus size={15} />} />
            <IconButton aria-label="เพิ่ม" size="lg" variant="outline" icon={<Plus size={19} />} />
          </Row>
        </Demo>

        <Demo title="ButtonGroup" desc="แบบเว้นระยะ หรือ attached เป็นปุ่มแบ่งส่วน (segmented)"
          code={`<ButtonGroup attached aria-label="มุมมอง">\n  <Button variant={view==="list"?"secondary":"outline"} aria-pressed={…}>รายการ</Button>\n  …\n</ButtonGroup>`}>
          <ButtonGroup attached aria-label="มุมมองรายชื่อผู้ป่วย">
            <Button variant={view === "list" ? "secondary" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")} iconStart={<List size={17} />}>รายการ</Button>
            <Button variant={view === "grid" ? "secondary" : "outline"} aria-pressed={view === "grid"} onClick={() => setView("grid")} iconStart={<LayoutGrid size={17} />}>ตาราง</Button>
          </ButtonGroup>
          <ButtonGroup attached aria-label="เวร">
            <Button variant="outline" size="sm">เช้า</Button>
            <Button variant="outline" size="sm">บ่าย</Button>
            <Button variant="outline" size="sm">ดึก</Button>
          </ButtonGroup>
          <ButtonGroup aria-label="การกระทำ">
            <Button variant="outline">ยกเลิก</Button>
            <Button variant="primary">ยืนยันการให้ยา</Button>
          </ButtonGroup>
        </Demo>
      </div>
    </main>
  );
}
