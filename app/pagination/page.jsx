"use client";

import { useState } from "react";
import { ChevronsLeftRight, Loader2 } from "lucide-react";
import base from "../dashboard.module.css";
import u from "../ui.module.css";
import { ProgressBar } from "../components/Progress";
import PageHead from "../page-head";
import Pagination, { usePagination } from "../components/Pagination";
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

const NAMES = ["สมชาย ใจดี", "วรรณา สุขใจ", "ประเสริฐ มั่นคง", "กมลชนก ทองดี", "ธนพล ศรีสวัสดิ์", "นภัสสร แก้วใส", "อนุชา พงษ์ไพร", "พิมพ์ชนก รุ่งเรือง"];
const PATIENTS = Array.from({ length: 137 }, (_, i) => ({ id: `HN-${10300 + i}`, name: NAMES[(i * 5) % NAMES.length], dept: ["อายุรกรรม", "ศัลยกรรม", "กุมารเวช"][i % 3] }));
const NEWS = Array.from({ length: 23 }, (_, i) => `ประกาศฉบับที่ ${i + 1}`);

export default function PaginationPage() {
  const list = usePagination(PATIENTS, 10);
  const [big, setBig] = useState(12);
  const [simple, setSimple] = useState(1);
  const [dots, setDots] = useState(1);
  const [shown, setShown] = useState(6);
  const [loading, setLoading] = useState(false);

  function loadMore() {
    setLoading(true);
    setTimeout(() => { setShown(n => Math.min(n + 6, NEWS.length)); setLoading(false); }, 700);
  }

  return (
    <main className={base.main}>
      <PageHead icon={ChevronsLeftRight} title="Pagination" desc="แบ่งหน้าแบบเลขหน้า / ก่อน–ถัดไป / จุด / โหลดเพิ่ม • ย่อเลขหน้าด้วย … อัตโนมัติ" />
      <div className={u.grid2} style={{ alignItems: "start" }}>
        <Demo wide title="แบบเต็ม (ใช้กับรายการจริง)" desc="ข้อมูล 137 รายการ • เปลี่ยนจำนวนแถวต่อหน้า • พิมพ์เลขหน้าแล้วกด Enter เพื่อกระโดด"
          code={`const { items, page, setPage, pages, size, setSize, total } = usePagination(list, 10);\n<Pagination page={page} pages={pages} onChange={setPage}\n  total={total} size={size} onSizeChange={setSize} jump />`}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {list.items.map(p => (
              <li key={p.id} className={u.switchRow}>
                <span className={u.person}><span className={u.avatar} style={{ width: 32, height: 32, fontSize: ".75rem" }}>{p.name.slice(0, 2)}</span><span><strong>{p.name}</strong><small>{p.id}</small></span></span>
                <Badge>{p.dept}</Badge>
              </li>
            ))}
          </ul>
          <Pagination page={list.page} pages={list.pages} onChange={list.setPage} total={list.total} size={list.size} onSizeChange={list.setSize} sizes={[5, 10, 20, 50]} jump />
        </Demo>

        <Demo title="เลขหน้าจำนวนมาก" desc="50 หน้า • siblings กำหนดจำนวนเลขข้างหน้าปัจจุบัน"
          code={`<Pagination page={p} pages={50} onChange={setP} info={false} />\n<Pagination … siblings={2} edges={false} />`}>
          <Pagination page={big} pages={50} onChange={setBig} info={false} />
          <Pagination page={big} pages={50} onChange={setBig} info={false} siblings={2} edges={false} />
          <p className={u.small}>หน้าปัจจุบัน: <b>{big}</b></p>
        </Demo>

        <Demo title="แบบเรียบง่าย" desc="เหมาะกับมือถือหรือพื้นที่จำกัด"
          code={`<Pagination variant="simple" page={p} pages={8} onChange={setP} info={false} />`}>
          <Pagination variant="simple" page={simple} pages={8} onChange={setSimple} info={false} />
        </Demo>

        <Demo title="แบบจุด" desc="สำหรับสไลด์หรือขั้นตอนไม่กี่หน้า"
          code={`<Pagination variant="minimal" page={p} pages={5} onChange={setP} info={false} />`}>
          <div style={{ padding: 18, borderRadius: 14, background: "var(--surface-muted)", textAlign: "center", fontWeight: 600 }}>สไลด์ที่ {dots} / 5</div>
          <Pagination variant="minimal" page={dots} pages={5} onChange={setDots} info={false} />
        </Demo>

        <Demo title="โหลดเพิ่ม" desc="ทางเลือกแทนเลขหน้า สำหรับฟีดข่าวหรือรายการยาว"
          code={`<button onClick={loadMore}>โหลดเพิ่ม</button>`}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NEWS.slice(0, shown).map(n => <li key={n} className={u.switchRow}><span>{n}</span></li>)}
          </ul>
          <div style={{ display: "grid", justifyItems: "center", gap: 8 }}>
            <span className={`${u.small} ${u.muted}`}>แสดง {shown} จาก {NEWS.length}</span>
            <ProgressBar size="sm" value={shown} max={NEWS.length} style={{ width: 160 }} />
            {shown < NEWS.length
              ? <button className={u.btn} onClick={loadMore} disabled={loading}>{loading ? <><Loader2 size={16} />กำลังโหลด…</> : "โหลดเพิ่ม"}</button>
              : <span className={u.small}>แสดงครบทั้งหมดแล้ว</span>}
          </div>
        </Demo>
      </div>
    </main>
  );
}
