"use client";

import { useState } from "react";
import { Building2, Home, SquareCheck, Video } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { Checkbox, CheckboxGroup, RadioGroup, Switch } from "../components/Choice";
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
const Out = ({ v }) => <p className={u.small}>ค่าที่ได้: <code>{JSON.stringify(v)}</code></p>;

export default function ChoicePage() {
  const toast = useToast();
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const [checks, setChecks] = useState(["วัดความดัน"]);
  const [diseases, setDiseases] = useState([]);
  const [visit, setVisit] = useState("onsite");
  const [shift, setShift] = useState("morning");
  const [size, setSize] = useState("M");
  const [notif, setNotif] = useState({ sms: true, email: false, line: true });
  const [wifi, setWifi] = useState(true);

  const saveRemote = next => new Promise((res, rej) => setTimeout(() => {
    if (Math.random() < 0.3) { toast.error("บันทึกไม่สำเร็จ", { description: "สวิตช์ถูกย้อนกลับ ลองอีกครั้ง" }); rej(); }
    else { toast.success(next ? "เปิดการซิงก์แล้ว" : "ปิดการซิงก์แล้ว"); res(); }
  }, 900));

  return (
    <main className={base.main}>
      <PageHead icon={SquareCheck} title="Checkbox / Radio / Switch" desc="คลิกที่ข้อความได้ทั้งบรรทัด • ใช้ Tab / Space / ลูกศรได้ • รองรับ error, disabled, คำอธิบาย" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="Checkbox" desc="เดี่ยว พร้อมคำอธิบาย, error และ disabled"
          code={`<Checkbox label="ยอมรับ" description="…" checked={v} onChange={setV}\n  error={!v && "จำเป็น"} />`}>
          <Checkbox label="ยอมรับเงื่อนไขการใช้งาน" description="ข้อมูลจะถูกใช้เพื่อการรักษาเท่านั้น" checked={agree} onChange={setAgree}
            error={tried && !agree ? "กรุณายอมรับเงื่อนไขก่อนดำเนินการต่อ" : undefined} />
          <Checkbox label="รับข่าวสารทางอีเมล" defaultChecked />
          <Checkbox label="ตัวเลือกที่ปิดใช้งาน" disabled />
          <Checkbox label="เลือกแล้วและปิดใช้งาน" disabled defaultChecked />
          <button className={u.btnDark} style={{ justifySelf: "start" }} onClick={() => { setTried(true); if (agree) toast.success("ดำเนินการต่อ"); }}>ดำเนินการต่อ</button>
        </Demo>

        <Demo title="Checkbox Group + เลือกทั้งหมด" desc="ช่อง “เลือกทั้งหมด” แสดงสถานะครึ่ง (–) เมื่อเลือกบางรายการ"
          code={`<CheckboxGroup selectAll="เลือกทั้งหมด" columns={2}\n  options={[…]} value={arr} onChange={setArr} />`}>
          <CheckboxGroup label="รายการตรวจคัดกรอง" selectAll="เลือกทั้งหมด" columns={2} value={checks} onChange={setChecks}
            options={["วัดความดัน", "ชั่งน้ำหนัก", "วัดอุณหภูมิ", "เจาะน้ำตาล", "วัดออกซิเจน", { value: "เอกซเรย์", label: "เอกซเรย์", disabled: true }]} />
          <Out v={checks} />
        </Demo>

        <Demo title="ตัวเลือกพิเศษ “ไม่มี”" desc="เลือก “ไม่มี” แล้วตัวเลือกอื่นถูกล้าง และกลับกัน"
          code={`<CheckboxGroup exclusive="ไม่มี" options={[…, "ไม่มี"]} />`}>
          <CheckboxGroup label="โรคประจำตัว" exclusive="ไม่มี" columns={3} value={diseases} onChange={setDiseases}
            options={["เบาหวาน", "ความดันสูง", "โรคหัวใจ", "หอบหืด", "โรคไต", "ไม่มี"]} />
          <Out v={diseases} />
        </Demo>

        <Demo title="Radio Group" desc="แบบรายการพร้อมคำอธิบาย"
          code={`<RadioGroup label="ช่วงเวร" options={[{ value, label, description }]}\n  value={v} onChange={setV} />`}>
          <RadioGroup label="ช่วงเวร" value={shift} onChange={setShift} options={[
            { value: "morning", label: "เวรเช้า", description: "08:00 – 16:00 น." },
            { value: "evening", label: "เวรบ่าย", description: "16:00 – 24:00 น." },
            { value: "night", label: "เวรดึก", description: "00:00 – 08:00 น." },
            { value: "off", label: "วันหยุด", description: "ไม่สามารถเลือกได้ในเดือนนี้", disabled: true },
          ]} />
          <Out v={shift} />
        </Demo>

        <Demo title="Radio Card" desc="คลิกได้ทั้งการ์ด เหมาะกับตัวเลือกที่ต้องการคำอธิบายมาก"
          code={`<RadioGroup variant="card" columns={3} options={[{ value, label, icon, description }]} />`}>
          <RadioGroup label="รูปแบบการรับบริการ" variant="card" columns={3} value={visit} onChange={setVisit} options={[
            { value: "onsite", label: "ที่โรงพยาบาล", icon: <Building2 size={16} />, description: "พบแพทย์ที่ห้องตรวจ" },
            { value: "video", label: "วิดีโอคอล", icon: <Video size={16} />, description: "ปรึกษาออนไลน์" },
            { value: "home", label: "เยี่ยมบ้าน", icon: <Home size={16} />, description: "เฉพาะผู้ป่วยติดเตียง" },
          ]} />
          <Out v={visit} />
        </Demo>

        <Demo title="Radio Segment" desc="ตัวเลือกสั้น ๆ ไม่กี่ตัว"
          code={`<RadioGroup variant="segment" options={["S","M","L","XL"]} />`}>
          <RadioGroup label="ขนาดชุดผู้ป่วย" variant="segment" value={size} onChange={setSize} options={["S", "M", "L", "XL"]} />
          <Out v={size} />
        </Demo>

        <Demo title="Switch" desc="2 ขนาด • ป้ายซ้ายหรือขวา • ปิดใช้งาน"
          code={`<Switch label="SMS" description="…" checked={v} onChange={setV} />\n<Switch size="sm" labelPosition="end" … />`}>
          <div style={{ display: "grid", gap: 14 }}>
            <Switch label="แจ้งเตือนทาง SMS" description="ส่งก่อนนัด 1 วัน" checked={notif.sms} onChange={v => setNotif({ ...notif, sms: v })} />
            <Switch label="แจ้งเตือนทางอีเมล" description="สรุปนัดหมายรายสัปดาห์" checked={notif.email} onChange={v => setNotif({ ...notif, email: v })} />
            <Switch label="แจ้งเตือนทาง LINE" size="sm" labelPosition="end" checked={notif.line} onChange={v => setNotif({ ...notif, line: v })} />
            <Switch label="โหมดผู้ดูแลระบบ" description="ต้องได้รับสิทธิ์จากหัวหน้าแผนก" disabled />
          </div>
          <Out v={notif} />
        </Demo>

        <Demo title="Switch แบบบันทึกทันที (async)" desc="แสดงตัวหมุนระหว่างบันทึก ถ้าบันทึกไม่สำเร็จ (สุ่ม 30%) สวิตช์จะย้อนกลับเอง"
          code={`<Switch checked={v} onChange={next => api.save(next)} />\n// คืนค่า Promise → reject = ย้อนกลับ`}>
          <Switch label="ซิงก์ข้อมูลกับระบบ HIS" description="บันทึกไปยังเซิร์ฟเวอร์ทันทีที่สลับ" checked={wifi}
            onChange={next => { setWifi(next); return saveRemote(next).catch(e => { setWifi(!next); throw e; }); }} />
        </Demo>
      </div>
    </main>
  );
}
