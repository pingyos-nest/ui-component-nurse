"use client";

import { useState } from "react";
import { Activity, BedDouble, ClipboardList, HeartPulse, LayoutPanelTop, MoreHorizontal, Pill, Syringe, Thermometer } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Card, CardBody, CardFooter, CardHeader, StatCard } from "../components/Card";
import { Button, IconButton } from "../components/Button";
import { Badge } from "../components/Alert";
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
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 };
const BEDS = [
  { bed: "เตียง 8", name: "สมชาย ใจดี", hn: "HN-10231", dx: "Pneumonia" },
  { bed: "เตียง 9", name: "มาลี ศรีสุข", hn: "HN-10544", dx: "DM type 2" },
  { bed: "เตียง 12", name: "ประยุทธ แก้วมณี", hn: "HN-10872", dx: "Post-op Day 1" },
];

export default function CardPage() {
  const toast = useToast();
  const [sel, setSel] = useState("HN-10231");

  return (
    <main className={base.main}>
      <PageHead icon={LayoutPanelTop} title="Card" desc="กล่องจัดกลุ่มเนื้อหา การ์ดสถิติ และการ์ดที่กดได้" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="StatCard" desc="ตัวเลขสำคัญพร้อมหน่วยและการเปลี่ยนแปลง • invert เมื่อค่าลดลงคือดี"
          code={`<StatCard label="ผู้ป่วยในวอร์ด" value={28} unit="ราย" delta="+3" deltaLabel="จากเมื่อวาน" icon={<BedDouble size={18} />} />\n<StatCard label="อัตราการติดเชื้อ" value="1.2" unit="%" delta="-0.4" invert />`}>
          <div style={grid}>
            <StatCard label="ผู้ป่วยในวอร์ด" value={28} unit="ราย" delta="+3" deltaLabel="จากเมื่อวาน" icon={<BedDouble size={18} />} />
            <StatCard label="เตียงว่าง" value={4} unit="/ 32 เตียง" delta="-2" deltaLabel="จากเมื่อวาน" icon={<Activity size={18} />} />
            <StatCard label="อัตราการติดเชื้อ" value="1.2" unit="%" delta="-0.4" invert deltaLabel="เดือนนี้" icon={<Syringe size={18} />} />
            <StatCard label="ให้ยาตรงเวลา" value="98.5" unit="%" delta="0" deltaLabel="คงที่" icon={<Pill size={18} />} variant="soft" />
          </div>
        </Demo>

        <Demo title="Card + Header + Footer" desc="โครงสร้างมาตรฐาน: หัว (ไอคอน ชื่อ คำอธิบาย ปุ่ม) เนื้อหา และส่วนท้าย"
          code={`<Card>\n  <CardHeader icon={…} title="…" description="…" actions={<IconButton …/>} />\n  <CardBody>…</CardBody>\n  <CardFooter><Button>…</Button></CardFooter>\n</Card>`}>
          <Card variant="outline">
            <CardHeader icon={<HeartPulse size={18} />} title="สัญญาณชีพล่าสุด" description="สมชาย ใจดี • HN-10231 • 10:00 น."
              actions={<IconButton aria-label="ตัวเลือกเพิ่มเติม" size="sm" icon={<MoreHorizontal size={16} />} />} />
            <CardBody>
              BP 138/86 mmHg • PR 92 /min • RR 20 /min • T 37.8 °C • SpO₂ 96%
              <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}><Badge tone="amber" size="sm">มีไข้ต่ำ</Badge><Badge tone="blue" size="sm">NEWS 3</Badge></div>
            </CardBody>
            <CardFooter>
              <Button size="sm" variant="ghost">ดูกราฟ</Button>
              <Button size="sm" variant="primary" onClick={() => toast.success("บันทึกรอบใหม่แล้ว")}>บันทึกรอบใหม่</Button>
            </CardFooter>
          </Card>
        </Demo>

        <Demo title="รูปแบบ (variant) & padding" desc="default • outline • elevated • soft • padding sm / md / lg"
          code={`<Card variant="elevated" padding="sm">…</Card>`}>
          <div style={{ ...grid, gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
            {["default", "outline", "elevated", "soft"].map(v => (
              <Card key={v} variant={v} padding="sm">
                <CardHeader title={v} description="ข้อความตัวอย่าง" as="h3" />
              </Card>
            ))}
          </div>
          <Card padding="lg" variant="soft"><CardHeader icon={<Thermometer size={18} />} title="padding lg" description="สำหรับพื้นที่ว่างมาก หรือการ์ดสรุปเด่น" as="h3" /></Card>
        </Demo>

        <Demo wide title="การ์ดที่กดได้ (interactive)" desc="onClick → role=button กด Enter/Space ได้ • href → ลิงก์ • selected แสดงขอบเน้น"
          code={`<Card onClick={() => select(hn)} selected={sel === hn}>…</Card>\n<Card href="/table">…</Card>`}>
          <div style={grid}>
            {BEDS.map(b => (
              <Card key={b.hn} padding="sm" onClick={() => setSel(b.hn)} selected={sel === b.hn} aria-label={`${b.bed} ${b.name}`}>
                <CardHeader as="h3" title={b.name} description={`${b.bed} • ${b.hn}`} />
                <Badge tone={sel === b.hn ? "blue" : "neutral"} size="sm">{b.dx}</Badge>
              </Card>
            ))}
            <Card padding="sm" href="/table" variant="soft">
              <CardHeader as="h3" icon={<ClipboardList size={18} />} title="ดูรายชื่อทั้งหมด" description="ไปหน้าตารางผู้ป่วย →" />
            </Card>
          </div>
        </Demo>
      </div>
    </main>
  );
}
