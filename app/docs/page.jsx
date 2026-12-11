"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Library, Search } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Badge } from "../components/Alert";

/** Component catalogue. `file` is the import path relative to app/. */
const GROUPS = [
  {
    title: "พื้นฐาน",
    items: [
      { href: "/button", name: "Button", file: "components/Button", exports: "Button, IconButton, ButtonGroup", desc: "ปุ่ม 5 แบบ 3 ขนาด รองรับไอคอน สถานะกำลังโหลด และลิงก์", isNew: true },
      { href: "/input", name: "Input", file: "components/Input", exports: "Input, Textarea, PasswordInput, NumberInput", desc: "ช่องกรอกข้อมูลพร้อม label, hint, error และหน่วยวัด", isNew: true },
      { href: "/card", name: "Card", file: "components/Card", exports: "Card, CardHeader, CardBody, CardFooter, StatCard", desc: "กล่องเนื้อหาและการ์ดตัวเลขสถิติ", isNew: true },
      { href: "/avatar", name: "Avatar", file: "components/Avatar", exports: "Avatar, AvatarGroup", desc: "รูปโปรไฟล์หรือตัวย่อชื่อ พร้อมสถานะออนไลน์", isNew: true },
      { href: "/alert", name: "Alert / Badge", file: "components/Alert", exports: "Alert, Badge, CountBadge, StatusDot", desc: "ข้อความแจ้งในหน้าและป้ายสถานะ" },
      { href: "/tooltip", name: "Tooltip", file: "components/Tooltip", exports: "Tooltip, TooltipCard", desc: "คำอธิบายเมื่อชี้หรือโฟกัส" },
    ],
  },
  {
    title: "ฟอร์ม",
    items: [
      { href: "/select", name: "Select / Dropdown", file: "components/Select", exports: "Select, DropdownMenu", desc: "เลือกค่าเดียวหรือหลายค่า ค้นหาได้ และเมนูดรอปดาวน์" },
      { href: "/choice", name: "Checkbox / Radio / Switch", file: "components/Choice", exports: "Checkbox, CheckboxGroup, RadioGroup, Switch", desc: "ตัวเลือกแบบติ๊ก ตัวเลือกเดียว และสวิตช์เปิดปิด" },
      { href: "/datepicker", name: "Date Picker", file: "components/DatePicker", exports: "DatePicker, formatThai, toISO, fromISO", desc: "เลือกวันที่หรือช่วงวันที่ ปฏิทินพุทธศักราช" },
      { href: "/forms", name: "ตัวอย่างแบบฟอร์ม", file: "forms/page", exports: "—", desc: "แบบฟอร์มจริงที่ประกอบจากคอมโพเนนต์ข้างบน" },
    ],
  },
  {
    title: "การแสดงข้อมูล",
    items: [
      { href: "/table", name: "DataTable", file: "components/DataTable", exports: "DataTable", desc: "ตารางเรียงลำดับ ค้นหา เลือกแถว และแบ่งหน้า" },
      { href: "/pagination", name: "Pagination", file: "components/Pagination", exports: "Pagination, usePagination, pageRange", desc: "แบ่งหน้าข้อมูล" },
      { href: "/progress", name: "Progress / Skeleton", file: "components/Progress", exports: "ProgressBar, ProgressRing, Spinner, Steps, Skeleton, SkeletonText", desc: "แถบความคืบหน้า ตัวหมุน และโครงร่างระหว่างโหลด" },
      { href: "/timeline", name: "Timeline", file: "components/Timeline", exports: "Timeline, MedicationSchedule", desc: "ลำดับเหตุการณ์และตารางการให้ยา", isNew: true },
    ],
  },
  {
    title: "โครงสร้างและการนำทาง",
    items: [
      { href: "/tabs", name: "Tabs", file: "components/Tabs", exports: "Tabs", desc: "แท็บหลายรูปแบบ รองรับคีย์บอร์ดและ URL" },
      { href: "/accordion", name: "Accordion", file: "components/Accordion", exports: "Accordion", desc: "ส่วนเนื้อหาที่ยุบ/ขยายได้" },
      { href: "/breadcrumb", name: "Breadcrumb", file: "components/Breadcrumb", exports: "Breadcrumb, AutoBreadcrumb", desc: "เส้นทางของหน้าปัจจุบัน" },
      { href: "/modal", name: "Modal / Confirm", file: "components/Modal", exports: "Modal, ModalButton, useConfirm", desc: "กล่องโต้ตอบและการยืนยัน" },
      { href: "/drawer", name: "Drawer", file: "components/Drawer", exports: "Drawer", desc: "แผงที่เลื่อนออกจากด้านข้างหรือด้านล่าง", isNew: true },
      { href: "/toast", name: "Toast", file: "components/Toast", exports: "ToastProvider, useToast", desc: "การแจ้งเตือนชั่วคราวมุมจอ" },
    ],
  },
  {
    title: "งานพยาบาล",
    items: [
      { href: "/patient-card", name: "Patient Card", file: "components/PatientCard", exports: "PatientCard, AllergyBanner", desc: "การ์ดผู้ป่วย HN เตียง ระดับความเสี่ยง และการแพ้ยา", isNew: true },
      { href: "/vital-signs", name: "Vital Signs", file: "components/VitalSigns", exports: "VitalSign, VitalSignsPanel, VitalSignsForm, calcEWS", desc: "สัญญาณชีพ แจ้งค่าผิดปกติ และคะแนน Early Warning", isNew: true },
      { href: "/shift-schedule", name: "Shift Schedule", file: "components/ShiftSchedule", exports: "ShiftSchedule", desc: "ตารางเวรพยาบาล เช้า/บ่าย/ดึก พร้อมนับอัตรากำลัง", isNew: true },
    ],
  },
];

export default function DocsPage() {
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return GROUPS;
    return GROUPS.map(g => ({ ...g, items: g.items.filter(i => `${i.name} ${i.exports} ${i.desc}`.toLowerCase().includes(k)) })).filter(g => g.items.length);
  }, [q]);
  const total = GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <main className={base.main}>
      <PageHead icon={Library} title="คอมโพเนนต์ทั้งหมด" desc={`${total} รายการ • นำเข้าจาก app/components แล้วใช้ได้ทันที • ทุกตัวรองรับธีมมืด`} />

      <section className={u.card} style={{ marginBottom: 22, display: "grid", gap: 10 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>เริ่มต้นใช้งาน</h2>
        <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".8rem", overflowX: "auto", color: "var(--text-2)" }}><code>{`import { Button } from "../components/Button";
import { PatientCard } from "../components/PatientCard";

<Button variant="primary" iconStart={<Plus size={16} />}>เพิ่มผู้ป่วย</Button>`}</code></pre>
        <p className={`${u.small} ${u.muted}`}>
          สีทั้งหมดมาจาก design tokens ใน <code>app/globals.css</code> (เช่น <code>--primary</code>, <code>--surface</code>, <code>--text</code>, <code>--line</code>, <code>--danger</code>)
          เปลี่ยนค่าที่นั่นที่เดียวเพื่อปรับทั้งระบบ ธีมมืดกำหนดใน <code>[data-theme=&quot;dark&quot;]</code> และสลับได้ด้วย <code>useTheme()</code> จาก <code>app/theme.js</code>
        </p>
      </section>

      <div className={u.toolbar}>
        <label className={u.search}><Search size={18} aria-hidden="true" /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาคอมโพเนนต์…" aria-label="ค้นหาคอมโพเนนต์" /></label>
      </div>

      {!groups.length && <p className={u.empty}>ไม่พบคอมโพเนนต์ที่ตรงกับ “{q}”</p>}
      {groups.map(g => (
        <section key={g.title} style={{ marginBottom: 28 }} aria-labelledby={`g-${g.title}`}>
          <h2 id={`g-${g.title}`} style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 12 }}>{g.title}</h2>
          <div className={u.grid3}>
            {g.items.map(i => (
              <Link key={i.href} href={i.href} className={u.card} style={{ display: "grid", gap: 8, alignContent: "start", color: "inherit", textDecoration: "none" }}>
                <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <strong style={{ fontWeight: 600 }}>{i.name}</strong>
                  {i.isNew && <Badge tone="green" size="sm">ใหม่</Badge>}
                </span>
                <span className={`${u.small} ${u.muted}`}>{i.desc}</span>
                <code style={{ fontSize: ".72rem", color: "var(--text-3)", overflowWrap: "anywhere" }}>{i.exports}</code>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
