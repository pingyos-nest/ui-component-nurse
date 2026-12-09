"use client";

import { Fragment, useEffect, useState } from "react";
import { Check, Plus, Table2, Trash2 } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import PageHead from "../page-head";
import DataTable from "../components/DataTable";
import { Badge } from "../components/Alert";
import { useToast } from "../components/Toast";
import Modal, { ModalButton, useConfirm } from "../components/Modal";
import { formatThai } from "../components/DatePicker";

const STATUS = { pending: ["รอตรวจสอบ", "#be123c", "red"], confirmed: ["ยืนยันแล้ว", "#1d4ed8", "blue"], complete: ["เสร็จสิ้น", "#15803d", "green"], cancel: ["ยกเลิก", "#71717a", "neutral"] };
const DEPTS = ["อายุรกรรม", "ศัลยกรรม", "กุมารเวช", "สูติ-นรีเวช", "ทันตกรรม"];
const FIRST = ["สมชาย", "วรรณา", "ประเสริฐ", "กมลชนก", "ธนพล", "นภัสสร", "อนุชา", "พิมพ์ชนก", "สุรชัย", "อรุณี", "วิชัย", "มาลี", "ชัยวัฒน์", "ศิริพร", "ปิยะ"];
const LAST = ["ใจดี", "สุขใจ", "มั่นคง", "ทองดี", "ศรีสวัสดิ์", "แก้วใส", "พงษ์ไพร", "รุ่งเรือง", "บุญมา", "สายทอง"];
const DOCS = ["นพ.ประเสริฐ", "พญ.นภัสสร", "นพ.วิชัย", "พญ.ศิริพร"];

// deterministic sample data
const SEED = Array.from({ length: 48 }, (_, i) => {
  const d = new Date(2026, 11, 9 - (i % 20));
  return {
    id: `A${1100 - i}`,
    name: `${FIRST[(i * 7) % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`,
    hn: `HN-${10200 + ((i * 37) % 900)}`,
    age: 5 + ((i * 13) % 80),
    dept: DEPTS[i % DEPTS.length],
    doctor: DOCS[(i * 5) % DOCS.length],
    date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    time: `${String(8 + (i % 8)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
    fee: 300 + ((i * 173) % 2700),
    status: ["pending", "confirmed", "complete", "confirmed", "complete", "cancel"][i % 6],
  };
});

export default function TablePage() {
  const [rows, setRows] = useState(SEED);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1200); return () => clearTimeout(t); }, []);
  const confirm = useConfirm();
  const toast = useToast();
  const setStatus = (ids, status) => { setRows(rs => rs.map(r => ids.includes(r.id) ? { ...r, status } : r)); toast.success(`อัปเดต ${ids.length} รายการเป็น “${STATUS[status][0]}”`); };

  const columns = [
    { key: "id", label: "เลขที่", sortable: true, width: 90, hideable: false, render: r => <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{r.id}</span> },
    { key: "name", label: "ผู้รับบริการ", sortable: true, value: r => `${r.name} ${r.hn}`, render: r => (
      <span className={u.person}><span className={u.avatar} style={{ width: 32, height: 32, fontSize: ".75rem" }}>{r.name.slice(0, 2)}</span><span><strong>{r.name}</strong><small>{r.hn}</small></span></span>) },
    { key: "age", label: "อายุ", sortable: true, align: "end", width: 70 },
    { key: "dept", label: "แผนก", sortable: true },
    { key: "doctor", label: "แพทย์", sortable: true },
    { key: "date", label: "วันนัด", sortable: true, value: r => r.date, render: r => <span>{formatThai(r.date, true)}<small className={u.muted} style={{ display: "block", fontSize: ".75rem" }}>{r.time} น.</small></span> },
    { key: "fee", label: "ค่าบริการ", sortable: true, align: "end", render: r => <span style={{ fontVariantNumeric: "tabular-nums" }}>฿{r.fee.toLocaleString()}</span> },
    { key: "status", label: "สถานะ", sortable: true, value: r => STATUS[r.status][0], render: r => <Badge tone={STATUS[r.status][2]} dot>{STATUS[r.status][0]}</Badge> },
  ];
  const counts = Object.fromEntries(Object.keys(STATUS).map(k => [k, rows.filter(r => r.status === k).length]));

  return (
    <main className={base.main}>
      <PageHead icon={Table2} title="ตารางนัดหมาย" desc="ค้นหา เรียงลำดับ กรอง เลือกหลายแถว ซ่อนคอลัมน์ และส่งออก CSV" />
      <div className={u.grid4} style={{ marginBottom: 22 }}>
        {Object.entries(STATUS).map(([k, [l, c]]) => (
          <div key={k} className={u.card} style={{ padding: 18 }}>
            <Badge tone={STATUS[k][2]} dot>{l}</Badge>
            <p style={{ fontSize: "1.6rem", fontWeight: 600, marginTop: 6 }}>{counts[k]}</p>
          </div>
        ))}
      </div>

      <DataTable
        rows={rows}
        loading={loading}
        columns={columns}
        selectable
        exportName="appointments"
        initialSort={{ key: "date", dir: "desc" }}
        pageSizes={[10, 20, 50]}
        searchPlaceholder="ค้นหาชื่อ, HN, แพทย์..."
        filters={[
          { key: "dept", label: "แผนก", options: DEPTS.map(d => [d, d]) },
          { key: "status", label: "สถานะ", options: Object.entries(STATUS).map(([k, [l]]) => [k, l]) },
        ]}
        onRowClick={setDetail}
        toolbar={<button type="button" className={u.btnDark} style={{ height: 40 }} onClick={() => setRows(rs => [{ ...SEED[0], id: `N${String(Date.now()).slice(-5)}`, status: "pending", date: SEED[0].date }, ...rs])}><Plus size={16} />เพิ่ม</button>}
        bulkActions={(sel, clear) => (<>
          <button onClick={() => { setStatus(sel.map(r => r.id), "confirmed"); clear(); }}><Check size={14} />ยืนยัน</button>
          <button onClick={() => { setStatus(sel.map(r => r.id), "complete"); clear(); }}>ทำเครื่องหมายเสร็จสิ้น</button>
          <button onClick={async () => { if (await confirm({ tone: "danger", title: `ลบ ${sel.length} รายการ?`, message: "นัดหมายที่เลือกจะถูกลบออกจากตาราง", confirmText: "ลบ" })) { const ids = sel.map(r => r.id); const before = rows; setRows(rs => rs.filter(r => !ids.includes(r.id))); clear(); toast(`ลบ ${ids.length} รายการแล้ว`, { action: { label: "เลิกทำ", onClick: () => setRows(before) } }); } }}><Trash2 size={14} />ลบ</button>
        </>)}
      />

      <Modal open={!!detail} onClose={() => setDetail(null)} variant="drawer" size="sm"
        title={detail && `นัดหมาย ${detail.id}`} description={detail && `${detail.name} · ${detail.hn}`}
        footer={<ModalButton variant="primary" onClick={() => setDetail(null)}>ปิด</ModalButton>}>
        {detail && (<div style={{ display: "grid", gap: 18 }}>
          <Badge tone={STATUS[detail.status][2]} dot className={u.selfStart}>{STATUS[detail.status][0]}</Badge>
          <dl style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: "12px 16px", margin: 0, fontSize: ".9rem" }}>
            {[["ผู้รับบริการ", detail.name], ["HN", detail.hn], ["อายุ", `${detail.age} ปี`], ["แผนก", detail.dept], ["แพทย์", detail.doctor], ["วันนัด", `${formatThai(detail.date)} ${detail.time} น.`], ["ค่าบริการ", `฿${detail.fee.toLocaleString()}`]].map(([k, v]) => (
              <Fragment key={k}><dt className={u.muted}>{k}</dt><dd style={{ margin: 0, fontWeight: 500 }}>{v}</dd></Fragment>
            ))}
          </dl>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {Object.entries(STATUS).filter(([k]) => k !== detail.status).map(([k, [l]]) => (
              <ModalButton key={k} onClick={() => { setStatus([detail.id], k); setDetail({ ...detail, status: k }); }}>เปลี่ยนเป็น “{l}”</ModalButton>
            ))}
          </div>
        </div>)}
      </Modal>
    </main>
  );
}
