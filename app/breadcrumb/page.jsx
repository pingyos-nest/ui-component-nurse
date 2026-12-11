"use client";

import { Contact, FileText, Folder, FolderOpen, Navigation } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Breadcrumb, { AutoBreadcrumb } from "../components/Breadcrumb";

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 16, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

const patient = [
  { label: "ผู้รับบริการ", href: "/clients", icon: Contact },
  { label: "สมชาย ใจดี", href: "/clients" },
  { label: "ประวัติการรักษา" },
];
const deep = [
  { label: "ไฟล์", href: "/files", icon: Folder },
  { label: "เอกสารผู้ป่วย", href: "/files", icon: FolderOpen },
  { label: "ปี 2569", href: "/files", icon: FolderOpen },
  { label: "ธันวาคม", href: "/files", icon: FolderOpen },
  { label: "อายุรกรรม", href: "/files", icon: FolderOpen },
  { label: "แบบฟอร์มคัดกรอง-v3.pdf", icon: FileText },
];

export default function BreadcrumbPage() {
  return (
    <main className={base.main}>
      <PageHead icon={Navigation} title="Breadcrumb" desc="แสดงตำแหน่งของหน้าปัจจุบัน • ทุกหน้าในระบบมี Breadcrumb อัตโนมัติด้านบนชื่อหน้าแล้ว" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="พื้นฐาน" desc="รายการสุดท้ายคือหน้าปัจจุบัน (ไม่เป็นลิงก์)"
          code={`<Breadcrumb items={[\n  { label: "ผู้รับบริการ", href: "/clients", icon: Contact },\n  { label: "สมชาย ใจดี", href: "/clients" },\n  { label: "ประวัติการรักษา" },\n]} />`}>
          <Breadcrumb items={patient} />
        </Demo>

        <Demo title="ไอคอนหน้าแรก + ตัวคั่น" desc="home เพิ่มไอคอนบ้านด้านหน้า • ตัวคั่น chevron / slash / dot"
          code={`<Breadcrumb home separator="slash" items={…} />`}>
          <Breadcrumb home items={patient} />
          <Breadcrumb home separator="slash" items={patient} />
          <Breadcrumb home separator="dot" items={patient} />
        </Demo>

        <Demo title="ย่อเส้นทางยาว" desc="เกิน maxItems จะย่อส่วนกลางเป็น “…” กดเพื่อดูหน้าที่ซ่อน"
          code={`<Breadcrumb home maxItems={4} items={deepPath} />`}>
          <Breadcrumb home maxItems={4} items={deep} />
          <Breadcrumb home maxItems={6} items={deep} />
        </Demo>

        <Demo title="แบบกรอบ (contained)" desc="เหมาะกับวางบนพื้นหลังสีหรือรูปภาพ"
          code={`<Breadcrumb variant="contained" home items={…} />`}>
          <div style={{ padding: 20, borderRadius: 16, background: "linear-gradient(120deg,#ebe3f2,#ede9fe)" }}>
            <Breadcrumb variant="contained" home items={patient} />
          </div>
        </Demo>

        <Demo title="อัตโนมัติจาก URL" desc="อ่านชื่อและไอคอนจาก nav.js ตามหน้าที่เปิดอยู่ • ต่อท้ายรายการเพิ่มได้"
          code={`<AutoBreadcrumb />\n<AutoBreadcrumb extra={[{ label: "รายละเอียด" }]} />`}>
          <AutoBreadcrumb />
          <AutoBreadcrumb extra={[{ label: "ตัวอย่างหน้าย่อย" }]} />
        </Demo>
      </div>
    </main>
  );
}
