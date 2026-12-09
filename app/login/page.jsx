"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Disc3, Eye, EyeOff, HeartPulse, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { AUTH_KEY } from "../shell";
import s from "./login.module.css";
import { Checkbox } from "../components/Choice";
import { Alert } from "../components/Alert";

// Demo accounts — replace with a real API call when a backend exists.
const ACCOUNTS = [
  { email: "nurse@hospital.local", password: "nurse1234", name: "พยาบาล ตัวอย่าง", role: "พยาบาล" },
  { email: "admin@hospital.local", password: "admin1234", name: "ผู้ดูแล ระบบ", role: "ผู้ดูแลระบบ" },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("login");
  const [sent, setSent] = useState(false);

  function submit(e) {
    e.preventDefault();
    const err = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = "กรุณากรอกอีเมลให้ถูกต้อง";
    if (mode === "login" && password.length < 6) err.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    setErrors(err);
    if (Object.keys(err).length) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (mode === "forgot") { setSent(true); return; }
      const acc = ACCOUNTS.find(a => a.email === email.trim().toLowerCase() && a.password === password);
      if (!acc) { setErrors({ form: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" }); return; }
      const user = { email: acc.email, name: acc.name, role: acc.role, at: Date.now() };
      try { (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(user)); } catch {}
      const next = params.get("next");
      router.replace(next && next.startsWith("/") && next !== "/login" ? next : "/");
    }, 700);
  }

  const fill = acc => { setEmail(acc.email); setPassword(acc.password); setErrors({}); setMode("login"); };

  return (
    <div className={s.page}>
      <aside className={s.hero}>
        <div className={s.brand}><span><Disc3 size={20} /></span>New Project</div>
        <div>
          <h2>ระบบบริหารงานบริการ<br />สำหรับบุคลากรทางการแพทย์</h2>
          <p>ติดตามนัดหมาย ผู้รับบริการ และรายงานได้ในที่เดียว</p>
          <ul>
            <li><HeartPulse size={18} />ข้อมูลผู้ป่วยและสัญญาณชีพ</li>
            <li><ShieldCheck size={18} />ปลอดภัยตามมาตรฐาน PDPA</li>
          </ul>
        </div>
        <small>© 2569 New Project</small>
      </aside>

      <main className={s.main}>
        <form className={s.card} onSubmit={submit} noValidate>
          <div className={s.mobileBrand}><span><Disc3 size={18} /></span>New Project</div>
          <h1>{mode === "login" ? "เข้าสู่ระบบ" : "ลืมรหัสผ่าน"}</h1>
          <p className={s.sub}>{mode === "login" ? "ยินดีต้อนรับกลับ กรุณากรอกข้อมูลเพื่อเข้าใช้งาน" : "กรอกอีเมลขององค์กร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้"}</p>

          {errors.form && <Alert tone="error">{errors.form}</Alert>}
          {sent && mode === "forgot" && <Alert tone="success" title="ส่งลิงก์แล้ว">ตรวจสอบอีเมล {email} (ตัวอย่าง ไม่ได้ส่งจริง)</Alert>}

          <label className={s.field}>อีเมล
            <span className={s.input} data-invalid={!!errors.email}>
              <Mail size={18} />
              <input type="email" autoComplete="email" autoFocus value={email} onChange={e => { setEmail(e.target.value); setErrors({}); }} placeholder="name@hospital.local" aria-invalid={!!errors.email} />
            </span>
            {errors.email && <small role="alert">{errors.email}</small>}
          </label>

          {mode === "login" && (
            <label className={s.field}>
              <span className={s.row}>รหัสผ่าน<button type="button" className={s.link} onClick={() => { setMode("forgot"); setErrors({}); setSent(false); }}>ลืมรหัสผ่าน?</button></span>
              <span className={s.input} data-invalid={!!errors.password}>
                <Lock size={18} />
                <input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={e => { setPassword(e.target.value); setErrors({}); }} placeholder="••••••••" aria-invalid={!!errors.password} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </span>
              {errors.password && <small role="alert">{errors.password}</small>}
            </label>
          )}

          {mode === "login" && (
            <Checkbox label="จดจำการเข้าสู่ระบบ" checked={remember} onChange={setRemember} />
          )}

          <button className={s.submit} disabled={loading}>
            {loading ? <><Loader2 size={18} className={s.spin} />กำลังตรวจสอบ...</> : mode === "login" ? "เข้าสู่ระบบ" : "ส่งลิงก์รีเซ็ต"}
          </button>

          {mode === "forgot" ? (
            <button type="button" className={s.back} onClick={() => { setMode("login"); setSent(false); }}>← กลับไปหน้าเข้าสู่ระบบ</button>
          ) : (
            <>
              <div className={s.divider}><span>บัญชีทดลอง</span></div>
              <div className={s.demo}>
                {ACCOUNTS.map(a => (
                  <button type="button" key={a.email} onClick={() => fill(a)}>
                    <strong>{a.role}</strong><small>{a.email} / {a.password}</small>
                  </button>
                ))}
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
