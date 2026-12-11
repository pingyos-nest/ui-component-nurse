"use client";

import { useEffect, useState } from "react";
import { Loader } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import { LoadingScreen, LogoLoader, ProgressBar, ProgressRing, SkeletonLogo, SkeletonPreset, Skeleton, SkeletonText, Spinner, Steps } from "../components/Progress";
import { Badge } from "../components/Alert";

function Demo({ title, desc, code, children, wide }) {
  return (
    <section className={u.card} style={{ display: "grid", gap: 16, alignContent: "start", gridColumn: wide ? "1 / -1" : undefined }}>
      <div><h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{title}</h2><p className={`${u.small} ${u.muted}`}>{desc}</p></div>
      {children}
      <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "var(--surface-muted)", fontSize: ".75rem", overflowX: "auto", color: "var(--text-2)" }}><code>{code}</code></pre>
    </section>
  );
}

const PEOPLE = [["สมชาย ใจดี", "HN-10231", "อายุรกรรม"], ["วรรณา สุขใจ", "HN-10232", "กุมารเวช"], ["ประเสริฐ มั่นคง", "HN-10233", "ศัลยกรรม"], ["กมลชนก ทองดี", "HN-10234", "สูติ-นรีเวช"]];

export default function ProgressPage() {
  const [up, setUp] = useState(0);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [splash, setSplash] = useState(false);
  useEffect(() => { if (!splash) return; const t = setTimeout(() => setSplash(false), 2500); return () => clearTimeout(t); }, [splash]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setUp(v => { if (v >= 100) { setRunning(false); return 100; } return v + 4; }), 120);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => { if (!loading) return; const t = setTimeout(() => setLoading(false), 1800); return () => clearTimeout(t); }, [loading]);

  return (
    <main className={base.main}>
      <PageHead icon={Loader} title="Progress / Skeleton" desc="แถบความคืบหน้า วงแหวน ขั้นตอน ตัวหมุน และโครงร่างระหว่างโหลด" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo title="Progress Bar" desc="ป้ายกำกับ + ค่า • 3 ขนาด • สีตามความหมาย"
          code={`<ProgressBar label="อัปโหลด" value={v} showValue />\n<ProgressBar size="sm" tone="green" value={80} />`}>
          <ProgressBar label="อัปโหลดเอกสาร" value={up} showValue tone={up === 100 ? "green" : "blue"} valueText={up === 100 ? "เสร็จสิ้น" : undefined} />
          <div style={{ display: "flex", gap: 8 }}>
            <button className={u.btnDark} onClick={() => { setUp(0); setRunning(true); }} disabled={running}>{running ? "กำลังอัปโหลด…" : "เริ่มอัปโหลด"}</button>
            <button className={u.btn} onClick={() => { setRunning(false); setUp(0); }}>รีเซ็ต</button>
          </div>
          <ProgressBar size="sm" tone="green" value={82} label="ความพึงพอใจ" showValue />
          <ProgressBar size="lg" tone="amber" value={64} label="อัตราครองเตียง" showValue />
          <ProgressBar tone="red" value={93} label="สต็อกยาที่ใช้ไป" showValue valueText="93 / 100 กล่อง" />
        </Demo>

        <Demo title="ไม่ทราบระยะเวลา / ลาย / หลายส่วน" desc="indeterminate • striped + animated • segments แสดงสัดส่วน"
          code={`<ProgressBar indeterminate label="กำลังซิงก์…" />\n<ProgressBar striped animated value={60} />\n<ProgressBar segments={[{ value, tone, label }]} />`}>
          <ProgressBar indeterminate label="กำลังซิงก์ข้อมูลกับระบบ HIS…" />
          <ProgressBar striped animated value={60} label="กำลังประมวลผลรายงาน" showValue tone="violet" />
          <ProgressBar label="เตียงทั้งหมด 120 เตียง" segments={[
            { value: 72, tone: "blue", label: "มีผู้ป่วย" }, { value: 24, tone: "green", label: "ว่าง" }, { value: 14, tone: "amber", label: "ทำความสะอาด" }, { value: 10, tone: "red", label: "ซ่อมบำรุง" },
          ]} max={120} />
        </Demo>

        <Demo title="Progress Ring" desc="วงกลมแสดงเปอร์เซ็นต์ • ใส่ข้อความตรงกลางเองได้"
          code={`<ProgressRing value={75} size={120} label="ของเป้าหมาย" />`}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
            <ProgressRing value={75} size={120} thickness={10} label="ของเป้าหมาย" />
            <ProgressRing value={up} size={88} tone={up === 100 ? "green" : "blue"} />
            <ProgressRing value={4.7} max={5} size={88} tone="amber"><strong style={{ fontSize: 20 }}>4.7</strong><small>คะแนน</small></ProgressRing>
            <ProgressRing indeterminate size={40} thickness={4} />
          </div>
        </Demo>

        <Demo title="ขั้นตอน + ตัวหมุน" desc="Steps แสดงความคืบหน้าเป็นช่วง • Spinner สำหรับปุ่มหรือพื้นที่เล็ก"
          code={`<Steps current={1} steps={["ส่งคำขอ","ตรวจสอบ","อนุมัติ","เสร็จสิ้น"]} />\n<Spinner size={18} />`}>
          <Steps current={step} steps={["ส่งคำขอ", "ตรวจสอบเอกสาร", "แพทย์อนุมัติ", "เสร็จสิ้น"]} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button className={`${u.btn} ${u.btnSm}`} onClick={() => setStep(s => Math.max(0, s - 1))}>ย้อนกลับ</button>
            <button className={`${u.btn} ${u.btnSm}`} onClick={() => setStep(s => Math.min(4, s + 1))}>ขั้นถัดไป</button>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, marginInlineStart: "auto" }} className={u.small}><Spinner size={16} tone="blue" />กำลังบันทึก</span>
            <button className={u.btnDark} disabled style={{ opacity: .8 }}><Spinner size={16} tone="#fff" />กำลังส่ง…</button>
          </div>
        </Demo>

        <Demo wide title="โลโก้ขณะโหลด" desc="LogoLoader: วงแหวนรอบโลโก้ (หมุน หรือแสดง % จริง) • LoadingScreen: หน้าจอเต็มตอนเปิดระบบ • SkeletonLogo: พื้นที่รูปภาพที่มีโลโก้จาง ๆ"
          code={`<LogoLoader label="กำลังเตรียมข้อมูล" />\n<LogoLoader value={progress} />\n<LogoLoader logo="/logo.png" />   // ใช้รูปโลโก้ของคุณ\n<LoadingScreen overlay message="กำลังบันทึก…" />\n<SkeletonLogo height={160} />`}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "center" }}>
            <LogoLoader label="กำลังเตรียมข้อมูล" />
            <LogoLoader value={up} label="อัปโหลดเอกสาร" tone={up === 100 ? "green" : "primary"} />
            <LogoLoader size={48} tone="secondary" pulse={false} />
            <div style={{ flex: "1 1 220px", minWidth: 200 }}><SkeletonLogo height={150} /></div>
          </div>
          <button className={u.btnDark} style={{ justifySelf: "start" }} onClick={() => setSplash(true)}>แสดงหน้าจอโหลดเต็มจอ (2.5 วินาที)</button>
          {splash && <LoadingScreen overlay message="กำลังซิงก์ข้อมูลกับระบบ HIS…" />}
        </Demo>

        <Demo wide title="Skeleton" desc="แสดงโครงร่างระหว่างโหลด แล้วแทนที่ด้วยข้อมูลจริง (จำลองโหลด 1.8 วินาที)"
          code={`{loading ? <SkeletonPreset type="list" rows={4} /> : <List … />}\n<Skeleton circle height={40} /> · <SkeletonText lines={3} />`}>
          <button className={u.btn} style={{ justifySelf: "start" }} onClick={() => setLoading(true)} disabled={loading}>{loading ? "กำลังโหลด…" : "โหลดใหม่"}</button>
          <div className={u.grid3} style={{ alignItems: "start" }}>
            <div className={u.card} style={{ padding: 18 }}>
              {loading ? <SkeletonPreset type="card" /> : (
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={{ height: 140, borderRadius: 14, background: "linear-gradient(135deg,#7f5d99,#a98cc0)" }} />
                  <strong style={{ fontWeight: 600 }}>โรงพยาบาลได้รับการรับรอง HA</strong>
                  <p className={`${u.small} ${u.muted}`}>ต่อเนื่องเป็นปีที่ 5 ขอบคุณบุคลากรทุกท่าน</p>
                  <Badge tone="amber">รางวัล</Badge>
                </div>
              )}
            </div>
            <div className={u.card} style={{ padding: 18 }}>
              {loading ? <SkeletonPreset type="list" rows={4} /> : PEOPLE.map(([n, hn, d]) => (
                <div key={hn} className={u.switchRow}><span className={u.person}><span className={u.avatar}>{n.slice(0, 2)}</span><span><strong>{n}</strong><small>{hn}</small></span></span><Badge>{d}</Badge></div>
              ))}
            </div>
            <div className={u.card} style={{ padding: 18, display: "grid", gap: 14 }}>
              {loading ? <><SkeletonPreset type="stat" /><SkeletonText lines={4} /></> : (<>
                <div className={u.person}><ProgressRing value={86} size={44} thickness={5} showValue={false} /><span><small>ผู้ป่วยวันนี้</small><strong style={{ fontSize: "1.5rem" }}>128</strong></span></div>
                <p className={u.muted} style={{ fontSize: ".9rem", lineHeight: 1.7 }}>เพิ่มขึ้น 12% จากสัปดาห์ก่อน ส่วนใหญ่มารับบริการช่วงเช้า 08:00–11:00 น. แผนกอายุรกรรมมีผู้ป่วยมากที่สุด</p>
              </>)}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span className={u.small}>ชิ้นส่วนพื้นฐาน:</span>
            <Skeleton circle height={32} /><Skeleton width={120} /><Skeleton width={60} height={24} radius={99} /><Skeleton width={80} height={36} radius={12} />
          </div>
        </Demo>
      </div>
    </main>
  );
}
