"use client";

import { useState } from "react";
import { Archive, ChevronDown, Copy, Ellipsis, ListFilter, Pencil, Printer, Share2, Stethoscope, Trash2, UserRound } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import Select, { DropdownMenu } from "../components/Select";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/Modal";

function Demo({ title, desc, code, children }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const Out = ({ v }) => <p className={u.small}>ค่าที่ได้: <code>{JSON.stringify(v)}</code></p>;

const DOCTORS = [
  { value: "d1", label: "นพ.ประเสริฐ มั่นคง", description: "ศัลยกรรม · ว่าง 3 ช่วง", group: "ศัลยกรรม", icon: <Stethoscope size={16} /> },
  { value: "d2", label: "นพ.วิชัย บุญมา", description: "ศัลยกรรม · เต็ม", group: "ศัลยกรรม", icon: <Stethoscope size={16} />, disabled: true },
  { value: "d3", label: "พญ.นภัสสร แก้วใส", description: "สูติ-นรีเวช · ว่าง 5 ช่วง", group: "สูติ-นรีเวช", icon: <Stethoscope size={16} /> },
  { value: "d4", label: "พญ.ศิริพร สายทอง", description: "อายุรกรรม · ว่าง 1 ช่วง", group: "อายุรกรรม", icon: <Stethoscope size={16} /> },
  { value: "d5", label: "นพ.ชัยวัฒน์ รุ่งเรือง", description: "อายุรกรรม · ว่าง 4 ช่วง", group: "อายุรกรรม", icon: <Stethoscope size={16} /> },
];
const SYMPTOMS = ["ไข้", "ไอ", "เจ็บคอ", "ปวดศีรษะ", "ปวดท้อง", "คลื่นไส้", "ท้องเสีย", "ผื่นคัน", "หายใจลำบาก", "เวียนศีรษะ", "อ่อนเพลีย"];
const WARDS = Array.from({ length: 40 }, (_, i) => ({ value: `w${i + 1}`, label: `วอร์ด ${i + 1}`, description: `ชั้น ${Math.floor(i / 4) + 2} · เตียงว่าง ${(i * 7) % 9}` }));

export default function SelectPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [status, setStatus] = useState("confirmed");
  const [doctor, setDoctor] = useState("");
  const [symptoms, setSymptoms] = useState(["ไข้", "ไอ"]);
  const [ward, setWard] = useState("");
  const [req, setReq] = useState("");
  const [tried, setTried] = useState(false);

  return (
    <main className={base.main}>
      <PageHead icon={ListFilter} title="Dropdown / Select" desc="ตัวเลือกแบบกำหนดเอง • ค้นหาได้ • เลือกหลายรายการ • เมนูคำสั่ง • ใช้คีย์บอร์ดได้ทั้งหมด" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="พื้นฐาน" desc="ใส่อาร์เรย์ข้อความหรืออ็อบเจกต์ { value, label } ก็ได้"
          code={`<Select label="สถานะ" options={[{ value: "pending", label: "รอตรวจสอบ" }, …]}\n  value={status} onChange={setStatus} />`}>
          <Select label="สถานะ" value={status} onChange={setStatus} options={[
            { value: "pending", label: "รอตรวจสอบ", icon: <span className={u.dot} style={{ "--c": "#be123c" }} /> },
            { value: "confirmed", label: "ยืนยันแล้ว", icon: <span className={u.dot} style={{ "--c": "#7f5d99" }} /> },
            { value: "complete", label: "เสร็จสิ้น", icon: <span className={u.dot} style={{ "--c": "#15803d" }} /> },
          ]} />
          <Out v={status} />
        </Demo>

        <Demo title="จัดกลุ่ม + คำอธิบาย + ปิดใช้งาน" desc="แพทย์ที่ตารางเต็มเลือกไม่ได้ • กด ✕ เพื่อล้างค่า"
          code={`options={[{ value, label, description, group, icon, disabled }]}\nclearable`}>
          <Select label="แพทย์ผู้ตรวจ" placeholder="เลือกแพทย์" clearable value={doctor} onChange={setDoctor} options={DOCTORS} />
          <Out v={doctor} />
        </Demo>

        <Demo title="เลือกหลายรายการ" desc="แสดงเป็นชิป กด Backspace บนช่องเพื่อลบตัวท้าย • มีปุ่มเลือกทั้งหมด / ล้าง"
          code={`<Select multiple searchable value={arr} onChange={setArr} options={…} />`}>
          <Select label="อาการ" multiple searchable placeholder="เลือกอาการ" value={symptoms} onChange={setSymptoms} options={SYMPTOMS} />
          <Out v={symptoms} />
        </Demo>

        <Demo title="ค้นหาในรายการยาว" desc="40 ตัวเลือก พิมพ์เพื่อกรอง เลื่อนด้วยลูกศร กด Enter เพื่อเลือก"
          code={`<Select searchable options={wards} … />`}>
          <Select label="วอร์ด" searchable placeholder="ค้นหาวอร์ด" value={ward} onChange={setWard} options={WARDS} emptyText="ไม่พบวอร์ดที่ค้นหา" />
          <Out v={ward} />
        </Demo>

        <Demo title="ตรวจสอบข้อมูล / ปิดใช้งาน" desc="แสดง error เมื่อยังไม่ได้เลือก • ช่องที่ปิดใช้งาน"
          code={`<Select required error={!v && "กรุณาเลือก"} />\n<Select disabled … />`}>
          <form onSubmit={e => { e.preventDefault(); setTried(true); if (req) toast.success(`ส่งแล้ว: ${req}`); }} style={{ display: "grid", gap: 12 }}>
            <Select label="ประเภทการตรวจ" required name="type" value={req} onChange={setReq} options={["ตรวจทั่วไป", "ตรวจสุขภาพประจำปี", "ฉีดวัคซีน", "ติดตามอาการ"]}
              error={tried && !req ? "กรุณาเลือกประเภทการตรวจ" : undefined} />
            <Select label="ห้องตรวจ (ระบบกำหนดให้)" disabled value="ห้อง 203" onChange={() => {}} options={["ห้อง 203"]} />
            <button className={u.btnDark} style={{ justifySelf: "start" }}>ส่ง</button>
          </form>
        </Demo>

        <Demo title="Dropdown Menu (เมนูคำสั่ง)" desc="หัวข้อ เส้นคั่น คีย์ลัด คำสั่งอันตราย และรายการที่ปิดใช้งาน"
          code={`<DropdownMenu trigger={<button>…</button>} items={[\n  { label: "แก้ไข", icon, onClick }, "separator",\n  { label: "ลบ", danger: true, onClick } ]} />`}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <DropdownMenu label="การทำงานกับนัดหมาย" trigger={<button className={u.btn}>จัดการ<ChevronDown size={16} /></button>} align="start" items={[
              { heading: "นัดหมาย A1031" },
              { label: "แก้ไข", icon: <Pencil size={16} />, shortcut: "E", onClick: () => toast("เปิดหน้าแก้ไข") },
              { label: "ทำสำเนา", icon: <Copy size={16} />, shortcut: "⌘D", onClick: () => toast.success("ทำสำเนาแล้ว") },
              { label: "พิมพ์ใบนัด", icon: <Printer size={16} />, shortcut: "⌘P", onClick: () => toast.info("กำลังส่งไปเครื่องพิมพ์…") },
              { label: "แชร์", icon: <Share2 size={16} />, disabled: true },
              "separator",
              { label: "เก็บถาวร", icon: <Archive size={16} />, onClick: () => toast("เก็บถาวรแล้ว") },
              { label: "ลบนัดหมาย", icon: <Trash2 size={16} />, danger: true, onClick: async () => { if (await confirm({ tone: "danger", title: "ลบนัดหมาย A1031?", confirmText: "ลบ" })) toast.success("ลบแล้ว"); } },
            ]} />
            <DropdownMenu label="บัญชี" trigger={<button className={u.icon} aria-label="เมนูบัญชี"><UserRound size={18} /></button>} align="start" width={200} items={[
              { heading: "พยาบาล ตัวอย่าง" },
              { label: "โปรไฟล์", onClick: () => toast("ไปหน้าโปรไฟล์") },
              { label: "ตั้งค่า", onClick: () => toast("ไปหน้าตั้งค่า") },
              "separator",
              { label: "ออกจากระบบ", danger: true, onClick: () => toast("ตัวอย่างเท่านั้น") },
            ]} />
            <DropdownMenu trigger={<button className={u.icon} aria-label="ตัวเลือกเพิ่มเติม"><Ellipsis size={18} /></button>} align="start" items={[
              { label: "รีเฟรช", onClick: () => toast("รีเฟรชแล้ว") }, { label: "ส่งออก", onClick: () => toast("ส่งออกแล้ว") },
            ]} />
          </div>
        </Demo>
      </div>
    </main>
  );
}
