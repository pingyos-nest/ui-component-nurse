"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, CircleCheck, ClipboardList, Upload } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import f from "./forms.module.css";
import { Checkbox, CheckboxGroup, RadioGroup, Switch } from "../components/Choice";
import PageHead from "../page-head";
import Select from "../components/Select";
import DatePicker, { formatThai, toISO } from "../components/DatePicker";

const STEPS = ["ข้อมูลส่วนตัว", "ที่อยู่และการติดต่อ", "ข้อมูลสุขภาพ", "ตรวจสอบและยืนยัน"];
const DISEASES = ["เบาหวาน", "ความดันโลหิตสูง", "โรคหัวใจ", "โรคหอบหืด", "โรคไต", "ไม่มี"];
const PROVINCES = ["กรุงเทพมหานคร","กระบี่","กาญจนบุรี","กาฬสินธุ์","กำแพงเพชร","ขอนแก่น","จันทบุรี","ฉะเชิงเทรา","ชลบุรี","ชัยนาท","ชัยภูมิ","ชุมพร","เชียงราย","เชียงใหม่","ตรัง","ตราด","ตาก","นครนายก","นครปฐม","นครพนม","นครราชสีมา","นครศรีธรรมราช","นครสวรรค์","นนทบุรี","นราธิวาส","น่าน","บึงกาฬ","บุรีรัมย์","ปทุมธานี","ประจวบคีรีขันธ์","ปราจีนบุรี","ปัตตานี","พระนครศรีอยุธยา","พะเยา","พังงา","พัทลุง","พิจิตร","พิษณุโลก","เพชรบุรี","เพชรบูรณ์","แพร่","ภูเก็ต","มหาสารคาม","มุกดาหาร","แม่ฮ่องสอน","ยโสธร","ยะลา","ร้อยเอ็ด","ระนอง","ระยอง","ราชบุรี","ลพบุรี","ลำปาง","ลำพูน","เลย","ศรีสะเกษ","สกลนคร","สงขลา","สตูล","สมุทรปราการ","สมุทรสงคราม","สมุทรสาคร","สระแก้ว","สระบุรี","สิงห์บุรี","สุโขทัย","สุพรรณบุรี","สุราษฎร์ธานี","สุรินทร์","หนองคาย","หนองบัวลำภู","อ่างทอง","อำนาจเจริญ","อุดรธานี","อุตรดิตถ์","อุทัยธานี","อุบลราชธานี"];
const EMPTY = {
  prefix: "นาย", first: "", last: "", idcard: "", birth: "", sex: "", blood: "",
  phone: "", email: "", address: "", province: "", zip: "", contactName: "", contactPhone: "",
  diseases: [], onset: "", visitDate: "", allergy: "no", allergyDetail: "", symptom: "", pain: 0, dept: "", file: null,
  consent: false, sms: true,
};

const thaiId = v => {
  const d = v.replace(/\D/g, "");
  if (d.length !== 13) return false;
  const sum = [...d.slice(0, 12)].reduce((s, n, i) => s + +n * (13 - i), 0);
  return (11 - (sum % 11)) % 10 === +d[12];
};
const fmtId = v => {
  const d = v.replace(/\D/g, "").slice(0, 13);
  return [d.slice(0, 1), d.slice(1, 5), d.slice(5, 10), d.slice(10, 12), d.slice(12)].filter(Boolean).join("-");
};
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); };
const fmtPhone = v => { const d = v.replace(/\D/g, "").slice(0, 10); return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join("-"); };

function validate(step, v) {
  const e = {};
  if (step === 0) {
    if (!v.first.trim()) e.first = "กรุณากรอกชื่อ";
    if (!v.last.trim()) e.last = "กรุณากรอกนามสกุล";
    if (!thaiId(v.idcard)) e.idcard = "เลขบัตรประชาชนไม่ถูกต้อง (13 หลัก)";
    if (!v.birth) e.birth = "กรุณาเลือกวันเกิด";
    else if (new Date(v.birth) > new Date()) e.birth = "วันเกิดต้องไม่เกินวันนี้";
    if (!v.sex) e.sex = "กรุณาเลือกเพศ";
  }
  if (step === 1) {
    if (v.phone.replace(/\D/g, "").length !== 10) e.phone = "เบอร์โทรต้องมี 10 หลัก";
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = "รูปแบบอีเมลไม่ถูกต้อง";
    if (!v.address.trim()) e.address = "กรุณากรอกที่อยู่";
    if (!v.province) e.province = "กรุณาเลือกจังหวัด";
    if (!/^\d{5}$/.test(v.zip)) e.zip = "รหัสไปรษณีย์ 5 หลัก";
  }
  if (step === 2) {
    if (v.allergy === "yes" && !v.allergyDetail.trim()) e.allergyDetail = "กรุณาระบุยาหรือสารที่แพ้";
    if (!v.dept) e.dept = "กรุณาเลือกแผนก";
    if (!v.visitDate) e.visitDate = "กรุณาเลือกวันที่สะดวกเข้ารับบริการ";
    if (!v.symptom.trim()) e.symptom = "กรุณาอธิบายอาการเบื้องต้น";
  }
  if (step === 3 && !v.consent) e.consent = "กรุณายอมรับเงื่อนไขก่อนส่งข้อมูล";
  return e;
}

function Field({ label, error, hint, required, children, wide }) {
  return (
    <label className={`${f.field} ${wide ? f.wide : ""}`}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      {children}
      {error ? <small className={f.error} role="alert">{error}</small> : hint && <small className={f.hint}>{hint}</small>}
    </label>
  );
}

export default function FormsPage() {
  const [step, setStep] = useState(0);
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const set = (k, val) => { setV(x => ({ ...x, [k]: val })); setErrors(e => ({ ...e, [k]: undefined })); };
  const inv = k => ({ "aria-invalid": !!errors[k] || undefined });

  function next(e) {
    e.preventDefault();
    const err = validate(step, v);
    setErrors(err);
    if (Object.keys(err).length) { const el = document.querySelector(`[name="${Object.keys(err)[0]}"]`); (el?.type === "hidden" ? el.parentElement.querySelector("button") : el)?.focus(); return; }
    if (step < 3) { setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else setDone(`HN-${String(Date.now()).slice(-5)}`);
  }
  const reset = () => { setV(EMPTY); setStep(0); setErrors({}); setDone(null); };

  if (done) return (
    <main className={base.main}>
      <section className={u.card} style={{ maxWidth: 560, margin: "40px auto", textAlign: "center", padding: 40, display: "grid", gap: 12, justifyItems: "center" }}>
        <CircleCheck size={56} color="#16a34a" />
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>ลงทะเบียนสำเร็จ</h1>
        <p className={u.muted}>บันทึกข้อมูลของ {v.prefix}{v.first} {v.last} เรียบร้อยแล้ว</p>
        <p style={{ fontSize: "1.25rem", fontWeight: 600, padding: "10px 20px", background: "var(--surface-muted)", borderRadius: 12 }}>{done}</p>
        <p className={`${u.small} ${u.muted}`}>กรุณามาตามนัดวันที่ {formatThai(v.visitDate)} และแจ้งหมายเลขนี้ที่จุดคัดกรอง แผนก{v.dept}</p>
        <button className={u.btnDark} onClick={reset} style={{ marginTop: 12 }}>ลงทะเบียนรายใหม่</button>
      </section>
    </main>
  );

  return (
    <main className={base.main}>
      <PageHead icon={ClipboardList} title="แบบฟอร์มลงทะเบียนผู้ป่วยใหม่" desc="ช่องที่มีเครื่องหมาย * จำเป็นต้องกรอก" />

      <ol className={f.stepper}>
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
            <button type="button" disabled={i > step} onClick={() => setStep(i)}>
              <span>{i < step ? <Check size={14} /> : i + 1}</span>{s}
            </button>
          </li>
        ))}
      </ol>

      <form className={u.card} onSubmit={next} noValidate style={{ maxWidth: 880 }}>
        <h2 className={f.title}>{STEPS[step]}</h2>

        {step === 0 && (
          <div className={f.grid}>
            <Select label="คำนำหน้า" name="prefix" options={["นาย", "นาง", "นางสาว", "เด็กชาย", "เด็กหญิง"]} value={v.prefix} onChange={x => set("prefix", x)} />
            <Field label="ชื่อ" required error={errors.first}><input name="first" value={v.first} onChange={e => set("first", e.target.value)} {...inv("first")} autoComplete="given-name" /></Field>
            <Field label="นามสกุล" required error={errors.last}><input name="last" value={v.last} onChange={e => set("last", e.target.value)} {...inv("last")} autoComplete="family-name" /></Field>
            <Field label="เลขบัตรประชาชน" required error={errors.idcard} hint="ตัวอย่างที่ถูกต้อง: 1-1037-02071-81-1" wide>
              <input name="idcard" inputMode="numeric" placeholder="x-xxxx-xxxxx-xx-x" value={v.idcard} onChange={e => set("idcard", fmtId(e.target.value))} {...inv("idcard")} />
            </Field>
            <DatePicker label="วันเกิด" required name="birth" max={toISO(new Date())} value={v.birth} onChange={d => set("birth", d)} error={errors.birth} />
            <div className={f.wide}><RadioGroup label="เพศ" required name="sex" variant="card" columns={3} options={["ชาย", "หญิง", "ไม่ระบุ"]} value={v.sex} onChange={x => set("sex", x)} error={errors.sex} /></div>
            <Select label="กรุ๊ปเลือด" name="blood" hint="ถ้าไม่ทราบ เว้นว่างได้" placeholder="ไม่ทราบ" clearable options={["A", "B", "AB", "O"]} value={v.blood} onChange={x => set("blood", x)} />
          </div>
        )}

        {step === 1 && (
          <div className={f.grid}>
            <Field label="เบอร์โทรศัพท์" required error={errors.phone}><input name="phone" type="tel" inputMode="numeric" placeholder="08x-xxx-xxxx" value={v.phone} onChange={e => set("phone", fmtPhone(e.target.value))} {...inv("phone")} autoComplete="tel" /></Field>
            <Field label="อีเมล" error={errors.email} hint="ไม่บังคับ"><input name="email" type="email" value={v.email} onChange={e => set("email", e.target.value)} {...inv("email")} autoComplete="email" /></Field>
            <Field label="ที่อยู่" required error={errors.address} wide><textarea name="address" rows={3} value={v.address} onChange={e => set("address", e.target.value)} {...inv("address")} placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ" /></Field>
            <Select label="จังหวัด" required name="province" searchable placeholder="เลือกจังหวัด" options={PROVINCES} value={v.province} onChange={x => set("province", x)} error={errors.province} />
            <Field label="รหัสไปรษณีย์" required error={errors.zip}><input name="zip" inputMode="numeric" maxLength={5} value={v.zip} onChange={e => set("zip", e.target.value.replace(/\D/g, ""))} {...inv("zip")} /></Field>
            <div className={f.wide}><h3 className={f.sub}>ผู้ติดต่อกรณีฉุกเฉิน</h3></div>
            <Field label="ชื่อผู้ติดต่อ"><input name="contactName" value={v.contactName} onChange={e => set("contactName", e.target.value)} /></Field>
            <Field label="เบอร์ผู้ติดต่อ"><input name="contactPhone" type="tel" value={v.contactPhone} onChange={e => set("contactPhone", fmtPhone(e.target.value))} /></Field>
          </div>
        )}

        {step === 2 && (
          <div className={f.grid}>
            <div className={f.wide}><CheckboxGroup label="โรคประจำตัว" exclusive="ไม่มี" columns={3} options={DISEASES} value={v.diseases} onChange={x => set("diseases", x)} /></div>
            <div className={f.wide}><RadioGroup label="ประวัติการแพ้ยา" variant="segment" options={[{ value: "no", label: "ไม่แพ้" }, { value: "yes", label: "แพ้ยา / สาร" }, { value: "unknown", label: "ไม่ทราบ" }]} value={v.allergy} onChange={x => set("allergy", x)} /></div>
            {v.allergy === "yes" && (
              <Field label="ระบุยาหรือสารที่แพ้" required error={errors.allergyDetail} wide>
                <input name="allergyDetail" value={v.allergyDetail} onChange={e => set("allergyDetail", e.target.value)} {...inv("allergyDetail")} placeholder="เช่น Penicillin, อาหารทะเล" />
              </Field>
            )}
            <Select label="แผนกที่ต้องการรับบริการ" required name="dept" placeholder="เลือกแผนก" value={v.dept} onChange={x => set("dept", x)} error={errors.dept}
              options={[["อายุรกรรม", "โรคทั่วไป เบาหวาน ความดัน"], ["ศัลยกรรม", "ผ่าตัด แผล กระดูก"], ["กุมารเวช", "เด็กอายุไม่เกิน 15 ปี"], ["สูติ-นรีเวช", "ฝากครรภ์ โรคสตรี"], ["ทันตกรรม", "ฟันและช่องปาก"]].map(([value, description]) => ({ value, label: value, description }))} />
            <DatePicker label="วันที่เริ่มมีอาการ" name="onset" min={v.birth || undefined} max={toISO(new Date())} value={v.onset} onChange={d => set("onset", d)} hint="ไม่บังคับ" />
            <DatePicker label="วันที่สะดวกเข้ารับบริการ" required name="visitDate" min={addDays(1)} max={addDays(60)} disabledDays={[0]} value={v.visitDate} onChange={d => set("visitDate", d)} error={errors.visitDate} hint="จันทร์–เสาร์ ภายใน 60 วัน" />
            <Field label={`ระดับความเจ็บปวด: ${v.pain}/10`} hint="0 = ไม่ปวด, 10 = ปวดมากที่สุด">
              <input type="range" min={0} max={10} value={v.pain} onChange={e => set("pain", +e.target.value)} className={f.range} style={{ "--p": `${v.pain * 10}%`, "--c": v.pain >= 7 ? "#e11d48" : v.pain >= 4 ? "#f59e0b" : "#16a34a" }} />
            </Field>
            <Field label="อาการเบื้องต้น" required error={errors.symptom} wide>
              <textarea name="symptom" rows={4} maxLength={500} value={v.symptom} onChange={e => set("symptom", e.target.value)} {...inv("symptom")} placeholder="อธิบายอาการ ระยะเวลาที่เป็น" />
              <small className={f.count}>{v.symptom.length}/500</small>
            </Field>
            <div className={`${f.field} ${f.wide}`}>
              <span>เอกสารแนบ</span>
              <label className={f.drop}>
                <input type="file" accept="image/*,.pdf" onChange={e => set("file", e.target.files[0]?.name || null)} />
                <Upload size={22} />
                <strong>{v.file || "คลิกเพื่อเลือกไฟล์"}</strong>
                <small>รูปบัตรประชาชน ใบส่งตัว หรือผลตรวจ (PDF, JPG, PNG)</small>
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            {[
              ["ข้อมูลส่วนตัว", 0, [["ชื่อ-นามสกุล", `${v.prefix}${v.first} ${v.last}`], ["เลขบัตรประชาชน", v.idcard], ["วันเกิด", formatThai(v.birth)], ["เพศ", v.sex], ["กรุ๊ปเลือด", v.blood || "ไม่ทราบ"]]],
              ["ที่อยู่และการติดต่อ", 1, [["โทรศัพท์", v.phone], ["อีเมล", v.email || "-"], ["ที่อยู่", `${v.address} ${v.province} ${v.zip}`], ["ผู้ติดต่อฉุกเฉิน", v.contactName ? `${v.contactName} ${v.contactPhone}` : "-"]]],
              ["ข้อมูลสุขภาพ", 2, [["โรคประจำตัว", v.diseases.join(", ") || "-"], ["การแพ้ยา", v.allergy === "yes" ? v.allergyDetail : v.allergy === "no" ? "ไม่แพ้" : "ไม่ทราบ"], ["แผนก", v.dept], ["วันที่เริ่มมีอาการ", formatThai(v.onset) || "-"], ["วันที่สะดวกเข้ารับบริการ", formatThai(v.visitDate)], ["ระดับความเจ็บปวด", `${v.pain}/10`], ["อาการ", v.symptom], ["เอกสารแนบ", v.file || "-"]]],
            ].map(([title, s, rows]) => (
              <section key={title} className={f.review}>
                <header><h3>{title}</h3><button type="button" className={`${u.btn} ${u.btnSm}`} onClick={() => setStep(s)}>แก้ไข</button></header>
                <dl>{rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
              </section>
            ))}
            <Switch label="รับการแจ้งเตือนนัดหมายทาง SMS" description={`ส่งไปที่ ${v.phone}`} checked={v.sms} onChange={x => set("sms", x)} className={f.smsRow} />
            <Checkbox name="consent" checked={v.consent} onChange={x => set("consent", x)} error={errors.consent} className={f.consent}
              label="ข้าพเจ้ายืนยันว่าข้อมูลถูกต้อง และยินยอมให้โรงพยาบาลเก็บและใช้ข้อมูลเพื่อการรักษาตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล" />
          </div>
        )}

        <footer className={f.actions}>
          {step > 0 ? <button type="button" className={u.btn} onClick={() => setStep(step - 1)}><ChevronLeft size={16} />ย้อนกลับ</button> : <button type="button" className={u.btn} onClick={reset}>ล้างข้อมูล</button>}
          <span className={`${u.small} ${u.muted}`}>ขั้นตอน {step + 1} จาก {STEPS.length}</span>
          <button className={u.btnDark}>{step === 3 ? <>ยืนยันและส่ง<Check size={16} /></> : <>ถัดไป<ChevronRight size={16} /></>}</button>
        </footer>
      </form>
    </main>
  );
}
