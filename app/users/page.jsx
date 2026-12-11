"use client";

import { useState } from "react";
import { Trash2, UserPlus, Users } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import Select from "../components/Select";
import { Switch } from "../components/Choice";
import { Badge, toneOf } from "../components/Alert";
import PageHead, { initials } from "../page-head";
import DataTable from "../components/DataTable";
import { useToast } from "../components/Toast";
import Modal, { ModalButton, useConfirm } from "../components/Modal";

const ROLES = { admin: ["ผู้ดูแลระบบ", "#e11d48"], doctor: ["แพทย์", "#7f5d99"], nurse: ["พยาบาล", "#16a34a"], staff: ["เจ้าหน้าที่", "#f59e0b"] };
const INIT = [
  { id: 1, name: "นพ.ประเสริฐ มั่นคง", email: "prasert@hospital.local", role: "doctor", dept: "ศัลยกรรม", active: true, last: "5 นาทีที่แล้ว" },
  { id: 2, name: "วรรณา สุขใจ", email: "wanna@hospital.local", role: "nurse", dept: "กุมารเวช", active: true, last: "1 ชั่วโมงที่แล้ว" },
  { id: 3, name: "สมชาย ใจดี", email: "somchai@hospital.local", role: "admin", dept: "สารสนเทศ", active: true, last: "ออนไลน์" },
  { id: 4, name: "กมลชนก ทองดี", email: "kamon@hospital.local", role: "nurse", dept: "อายุรกรรม", active: false, last: "3 วันที่แล้ว" },
  { id: 5, name: "พญ.นภัสสร แก้วใส", email: "napat@hospital.local", role: "doctor", dept: "สูติ-นรีเวช", active: true, last: "เมื่อวาน" },
  { id: 6, name: "ธนพล ศรีสวัสดิ์", email: "thanapol@hospital.local", role: "staff", dept: "เวชระเบียน", active: true, last: "2 ชั่วโมงที่แล้ว" },
];
const COLORS = [["#ebe3f2", "#7f5d99"], ["#dcfce7", "#15803d"], ["#fce7f3", "#be185d"], ["#ede9fe", "#6d28d9"], ["#fef3c7", "#b45309"]];

export default function UsersPage() {
  const [users, setUsers] = useState(INIT);
  const [invite, setInvite] = useState(false);
  const confirm = useConfirm();
  const toast = useToast();
  const patch = (id, p) => setUsers(us => us.map(x => x.id === id ? { ...x, ...p } : x));
  const color = id => COLORS[id % 5];
  const roleOptions = Object.entries(ROLES).map(([value, [label, c]]) => ({ value, label, icon: <span className={u.dot} style={{ "--c": c }} /> }));
  const columns = [
    { key: "name", label: "ผู้ใช้", sortable: true, hideable: false, value: x => `${x.name} ${x.email}`, render: x => (
      <span className={u.person}><span className={u.avatar} style={{ "--bg": color(x.id)[0], "--fg": color(x.id)[1] }}>{initials(x.name)}</span><span><strong>{x.name}</strong><small>{x.email}</small></span></span>) },
    { key: "role", label: "บทบาท", sortable: true, value: x => ROLES[x.role][0], render: x => (
      <div style={{ width: 150 }}><Select size="sm" value={x.role} onChange={r => patch(x.id, { role: r })} options={roleOptions} /></div>) },
    { key: "dept", label: "แผนก", sortable: true },
    { key: "last", label: "เข้าใช้ล่าสุด", render: x => <span className={u.muted}>{x.last}</span> },
    { key: "active", label: "สถานะ", sortable: true, value: x => x.active ? "ใช้งาน" : "ปิดใช้งาน", render: x => (
      <span aria-label={`เปิดใช้งาน ${x.name}`}><Switch size="sm" checked={x.active} onChange={on => patch(x.id, { active: on })} /></span>) },
    { key: "actions", label: "", hideable: false, render: x => <button className={u.icon} aria-label={`ลบ ${x.name}`} onClick={() => setUsers(us => us.filter(y => y.id !== x.id))}><Trash2 size={16} /></button> },
  ];

  function add(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    setUsers(us => [...us, { id: Date.now(), ...f, active: true, last: "ยังไม่เคยเข้าใช้" }]);
    setInvite(false);
    toast.success("เพิ่มผู้ใช้แล้ว", { description: `ส่งคำเชิญไปที่ ${f.email}` });
  }

  return (
    <main className={base.main}>
      <PageHead icon={Users} title="ผู้ใช้" desc={`ผู้ใช้ทั้งหมด ${users.length} คน · ใช้งานอยู่ ${users.filter(x => x.active).length} คน`}>
        <button className={u.btnDark} onClick={() => setInvite(true)}><UserPlus size={16} />เพิ่มผู้ใช้</button>
      </PageHead>
      <div className={u.grid4} style={{ marginBottom: 22 }}>
        {Object.entries(ROLES).map(([k, [l, c]]) => (
          <div key={k} className={u.card} style={{ padding: 20 }}>
            <Badge tone={toneOf(c)} dot>{l}</Badge>
            <p style={{ fontSize: "1.75rem", fontWeight: 600, marginTop: 8 }}>{users.filter(x => x.role === k).length}</p>
          </div>
        ))}
      </div>
      <DataTable
        rows={users}
        columns={columns}
        selectable
        exportName="users"
        initialSort={{ key: "name", dir: "asc" }}
        searchPlaceholder="ค้นหาชื่อ อีเมล แผนก"
        emptyText="ไม่พบผู้ใช้"
        filters={[
          { key: "role", label: "บทบาท", options: Object.entries(ROLES).map(([k, [l]]) => [k, l]) },
          { key: "active", label: "สถานะ", options: [["true", "ใช้งาน"], ["false", "ปิดใช้งาน"]] },
        ]}
        bulkActions={(sel, clear) => (<>
          <button onClick={() => { const ids = sel.map(x => x.id); setUsers(us => us.map(x => ids.includes(x.id) ? { ...x, active: true } : x)); clear(); }}>เปิดใช้งาน</button>
          <button onClick={() => { const ids = sel.map(x => x.id); setUsers(us => us.map(x => ids.includes(x.id) ? { ...x, active: false } : x)); clear(); }}>ปิดใช้งาน</button>
          <button onClick={async () => { if (await confirm({ tone: "danger", title: `ลบผู้ใช้ ${sel.length} คน?`, message: "ผู้ใช้ที่ถูกลบจะไม่สามารถเข้าสู่ระบบได้อีก", confirmText: "ลบผู้ใช้" })) { const ids = sel.map(x => x.id); const before = users; setUsers(us => us.filter(x => !ids.includes(x.id))); clear(); toast(`ลบผู้ใช้ ${ids.length} คนแล้ว`, { action: { label: "เลิกทำ", onClick: () => setUsers(before) } }); } }}><Trash2 size={14} />ลบ</button>
        </>)}
      />

      <Modal open={invite} onClose={() => setInvite(false)} size="sm" title="เพิ่มผู้ใช้" description="ผู้ใช้ใหม่จะได้รับอีเมลเชิญเข้าสู่ระบบ"
        footer={<><ModalButton onClick={() => setInvite(false)}>ยกเลิก</ModalButton><ModalButton variant="primary" type="submit" form="invite-form">เพิ่มผู้ใช้</ModalButton></>}>
        <form id="invite-form" className={u.form} onSubmit={add}>
          <label className={u.field}>ชื่อ-นามสกุล<input name="name" required autoFocus /></label>
          <label className={u.field}>อีเมล<input name="email" type="email" required /></label>
          <div className={u.grid2}>
            <Select label="บทบาท" name="role" defaultValue="nurse" options={roleOptions} />
            <label className={u.field}>แผนก<input name="dept" required /></label>
          </div>
        </form>
      </Modal>
    </main>
  );
}
