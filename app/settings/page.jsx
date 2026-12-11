"use client";

import { useState } from "react";
import { useTheme } from "../theme";
import { Bell, Check, Lock, Palette, Settings, User } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Select from "../components/Select";
import { Switch } from "../components/Choice";
import PageHead from "../page-head";
import Tabs from "../components/Tabs";
import { useToast } from "../components/Toast";

const NOTIFY = [["appt", "นัดหมายใหม่", "เมื่อมีผู้รับบริการจองนัดหมาย"], ["shift", "เปลี่ยนแปลงเวร", "เมื่อตารางเวรของคุณถูกแก้ไข"], ["mail", "อีเมลใหม่", "แจ้งเตือนเมื่อได้รับอีเมล"], ["news", "ข่าวสารองค์กร", "ประกาศและกิจกรรมของโรงพยาบาล"], ["digest", "สรุปรายสัปดาห์", "ส่งสรุปทางอีเมลทุกวันจันทร์"]];

export default function SettingsPage() {
  const toast = useToast();
  const [notify, setNotify] = useState({ appt: true, shift: true, mail: false, news: true, digest: false });
  const { theme, setTheme } = useTheme();
  const [density, setDensity] = useState("normal");
  const [twoFA, setTwoFA] = useState(false);
  const save = (e, msg = "บันทึกการตั้งค่าแล้ว") => { e?.preventDefault(); toast.success(msg); };

  return (
    <main className={base.main}>
      <PageHead icon={Settings} title="ตั้งค่า" />
      <Tabs variant="vertical" urlParam="tab" label="หมวดการตั้งค่า" items={[
        { id: "profile", label: "โปรไฟล์", icon: User, content: (<section className={u.card} style={{ maxWidth: 760 }}>
            <form className={u.form} onSubmit={save}>
              <div className={u.cardTitle}><h2>ข้อมูลส่วนตัว</h2></div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span className={u.avatar} style={{ width: 72, height: 72, fontSize: "1.25rem", "--bg": "#ebe3f2", "--fg": "#7f5d99" }}>พย</span>
                <div style={{ display: "flex", gap: 8 }}><button type="button" className={u.btn}>เปลี่ยนรูป</button><button type="button" className={u.btn} style={{ color: "#be123c" }}>ลบ</button></div>
              </div>
              <div className={u.grid2}>
                <label className={u.field}>ชื่อ<input defaultValue="พยาบาล" /></label>
                <label className={u.field}>นามสกุล<input defaultValue="ตัวอย่าง" /></label>
              </div>
              <label className={u.field}>อีเมล<input type="email" defaultValue="nurse@hospital.local" /></label>
              <div className={u.grid2}>
                <label className={u.field}>ตำแหน่ง<input defaultValue="พยาบาลวิชาชีพ" /></label>
                <Select label="แผนก" name="dept" defaultValue="อายุรกรรม" options={["อายุรกรรม", "ศัลยกรรม", "กุมารเวช", "สูติ-นรีเวช"]} />
              </div>
              <label className={u.field}>เกี่ยวกับฉัน<textarea rows={3} placeholder="แนะนำตัวสั้น ๆ" /></label>
              <button className={u.btnDark} style={{ justifySelf: "end" }}>บันทึกการเปลี่ยนแปลง</button>
            </form>
        </section>) },
        { id: "notify", label: "การแจ้งเตือน", icon: Bell, badge: Object.values(notify).filter(Boolean).length, content: (<section className={u.card} style={{ maxWidth: 760 }}>
            <div className={u.cardTitle}><h2>การแจ้งเตือน</h2></div>
            {NOTIFY.map(([k, l, d]) => (
              <div key={k} className={u.switchRow}><Switch label={l} description={d} className={u.grow} checked={notify[k]} onChange={on => { setNotify({ ...notify, [k]: on }); save(null, `${on ? "เปิด" : "ปิด"}การแจ้งเตือน “${l}” แล้ว`); }} /></div>
            ))}
        </section>) },
        { id: "security", label: "ความปลอดภัย", icon: Lock, content: (<section className={u.card} style={{ maxWidth: 760 }}>
            <form className={u.form} onSubmit={save}>
              <div className={u.cardTitle}><h2>เปลี่ยนรหัสผ่าน</h2></div>
              <label className={u.field}>รหัสผ่านปัจจุบัน<input type="password" autoComplete="current-password" required /></label>
              <div className={u.grid2}>
                <label className={u.field}>รหัสผ่านใหม่<input type="password" autoComplete="new-password" minLength={8} required /></label>
                <label className={u.field}>ยืนยันรหัสผ่านใหม่<input type="password" autoComplete="new-password" minLength={8} required /></label>
              </div>
              <button className={u.btnDark} style={{ justifySelf: "end" }}>อัปเดตรหัสผ่าน</button>
              <div className={u.switchRow} style={{ borderTop: "1px solid var(--line-soft)" }}><Switch label="ยืนยันตัวตนสองขั้นตอน (2FA)" description="ใช้รหัส OTP ทุกครั้งที่เข้าสู่ระบบ" className={u.grow} checked={twoFA} onChange={on => { setTwoFA(on); on ? toast.success("เปิดการยืนยันตัวตนสองขั้นตอนแล้ว") : toast.warning("ปิดการยืนยันตัวตนสองขั้นตอนแล้ว", { description: "บัญชีของคุณจะปลอดภัยน้อยลง" }); }} /></div>
              <div><strong style={{ fontWeight: 600, fontSize: ".9rem" }}>อุปกรณ์ที่เข้าสู่ระบบ</strong>
                {[["MacBook · Chrome", "กรุงเทพฯ · อุปกรณ์นี้"], ["iPhone · Safari", "กรุงเทพฯ · 2 ชั่วโมงที่แล้ว"]].map(([d, w]) => (
                  <div key={d} className={u.switchRow}><span><strong>{d}</strong><small>{w}</small></span>{!w.includes("อุปกรณ์นี้") && <button type="button" className={`${u.btn} ${u.btnSm}`}>ออกจากระบบ</button>}</div>
                ))}</div>
            </form>
        </section>) },
        { id: "display", label: "การแสดงผล", icon: Palette, content: (<section className={u.card} style={{ maxWidth: 760 }}>
            <div className={u.cardTitle}><h2>ธีม</h2></div>
            <div className={u.grid3} style={{ marginBottom: 24 }}>
              {[["light", "สว่าง", "#fff", "#f4f4f5"], ["dark", "มืด", "#18181b", "#3f3f46"], ["system", "ตามระบบ", "linear-gradient(90deg,#fff 50%,#18181b 50%)", "#a1a1aa"]].map(([k, l, bg, bar]) => (
                <button key={k} aria-pressed={theme === k} onClick={() => { setTheme(k); save(); }}
                  style={{ font: "inherit", cursor: "pointer", textAlign: "start", padding: 10, borderRadius: 16, background: "var(--surface)", border: `2px solid ${theme === k ? "var(--secondary)" : "var(--line)"}` }}>
                  <span style={{ display: "block", height: 70, borderRadius: 10, background: bg, border: "1px solid var(--line)", padding: 10 }}><i style={{ display: "block", width: "60%", height: 8, borderRadius: 4, background: bar }} /></span>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8, fontWeight: 500 }}>{l}{theme === k && <Check size={16} color="var(--secondary)" />}</span>
                </button>
              ))}
            </div>
            <div className={u.cardTitle}><h2>ความหนาแน่นของข้อมูล</h2></div>
            <Tabs variant="segment" label="ความหนาแน่น" value={density} onChange={setDensity} items={[["compact", "กระชับ"], ["normal", "ปกติ"], ["relaxed", "โปร่ง"]].map(([id, label]) => ({ id, label }))} />
            <p className={`${u.small} ${u.muted}`} style={{ marginTop: 16 }}>ธีมจะถูกใช้กับทั้งระบบและจำไว้ในเบราว์เซอร์นี้ • ความหนาแน่นยังเป็นตัวอย่างเฉพาะหน้านี้</p>
        </section>) },
      ]} />
    </main>
  );
}
