"use client";

import { CircleUserRound } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Avatar, AvatarGroup } from "../components/Avatar";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 14, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}
const Row = ({ children }) => <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>{children}</div>;
// Inline sample "photo" (no external request)
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb199"/><stop offset="1" stop-color="#7f5d99"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="31" r="14" fill="#fff" fill-opacity=".9"/><path d="M14 80c2-16 13-25 26-25s24 9 26 25z" fill="#fff" fill-opacity=".9"/></svg>`)}`;
const TEAM = [
  { name: "พญ.อรอุมา สายใจ", status: "online" },
  { name: "นาง กมลวรรณ ทองดี", status: "busy" },
  { name: "สุดารัตน์ มีสุข", status: "away" },
  { name: "นาย ธนพล วงศ์ใหญ่", status: "offline" },
  { name: "วิภาวี ศรีสวัสดิ์" },
  { name: "ปิยะนุช แสงทอง" },
  { name: "นพ.เกียรติศักดิ์ ใจกล้า" },
];

export default function AvatarPage() {
  return (
    <main className={base.main}>
      <PageHead icon={CircleUserRound} title="Avatar" desc="รูปโปรไฟล์ผู้ใช้ ตัวอักษรย่อ สถานะ และกลุ่ม" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="ขนาด" desc="xs 24 • sm 32 • md 40 • lg 56 • xl 80"
          code={`<Avatar name="สมชาย ใจดี" size="xs|sm|md|lg|xl" />`}>
          <Row>{["xs", "sm", "md", "lg", "xl"].map(sz => <Avatar key={sz} name="สมชาย ใจดี" size={sz} />)}</Row>
        </Demo>

        <Demo title="รูปภาพ & fallback" desc="ถ้าไม่มีรูป หรือโหลดรูปไม่สำเร็จ จะแสดงอักษรย่อแทน (ตัดคำนำหน้า นพ./พญ./นาง ออก)"
          code={`<Avatar name="มาลี ศรีสุข" src="/broken.jpg" />  // → "มา"`}>
          <Row>
            <Avatar size="lg" name="ภาพตัวอย่าง" src={PHOTO} />
            <Avatar size="lg" name="มาลี ศรีสุข" src="/does-not-exist.jpg" />
            <Avatar size="lg" name="พญ.อรอุมา สายใจ" />
            <Avatar size="lg" />
          </Row>
        </Demo>

        <Demo title="สีจากชื่อ" desc="สีพื้นคำนวณจากชื่อแบบคงที่ — ชื่อเดิมได้สีเดิมเสมอ รองรับโหมดมืด"
          code={`<Avatar name={patient.name} />`}>
          <Row>{TEAM.map(p => <Avatar key={p.name} name={p.name} />)}</Row>
        </Demo>

        <Demo title="รูปทรง & สถานะ" desc="circle / rounded • จุดสถานะ online / busy / away / offline (อ่านออกเสียงผ่าน aria-label)"
          code={`<Avatar name="…" status="online" />\n<Avatar name="…" shape="rounded" status="busy" />`}>
          <Row>{TEAM.slice(0, 4).map(p => <Avatar key={p.name} name={p.name} status={p.status} size="lg" />)}</Row>
          <Row>{TEAM.slice(0, 4).map(p => <Avatar key={p.name} name={p.name} status={p.status} size="lg" shape="rounded" />)}</Row>
        </Demo>

        <Demo wide title="AvatarGroup" desc="ซ้อนกันพร้อมขอบ • เกิน max แสดง +N (hover เพื่อดูชื่อที่เหลือ)"
          code={`<AvatarGroup max={4} label="ทีมพยาบาลเวรเช้า" items={team} />\n<AvatarGroup max={3} size="sm">{team.map(p => <Avatar key={p.name} name={p.name} />)}</AvatarGroup>`}>
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <AvatarGroup max={4} label="ทีมพยาบาลเวรเช้า" items={TEAM} />
              <span className={`${u.small} ${u.muted}`}>ทีมพยาบาลเวรเช้า วอร์ดอายุรกรรม 5</span>
            </div>
            <AvatarGroup max={3} size="sm" label="ผู้ดูแลผู้ป่วย HN-10231">{TEAM.map(p => <Avatar key={p.name} name={p.name} />)}</AvatarGroup>
            <AvatarGroup max={5} size="lg" shape="rounded" items={TEAM} label="ทีมสหวิชาชีพ" />
          </div>
        </Demo>
      </div>
    </main>
  );
}
