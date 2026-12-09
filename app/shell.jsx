"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, ChevronDown, ChevronRight, Disc3, PanelLeft, Search, Zap } from "lucide-react";
import { navLinks, navMain, navMore, navTop } from "./nav";
import Tooltip, { TooltipCard } from "./components/Tooltip";
import s from "./dashboard.module.css";

function NavGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={s.navGroup}>
      <button className={s.navTitle} aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}<ChevronDown className={open ? s.chevUp : ""} size={18} />
      </button>
      {open && <div className={s.navList}>{children}</div>}
    </div>
  );
}

function NavItem({ item: { href, label, icon: I, arrow, badge }, path, onNavigate }) {
  const active = href === "/" ? path === "/" : path.startsWith(href);
  return (
    <Link href={href} className={s.navItem} aria-current={active ? "page" : undefined} onClick={onNavigate}>
      <I size={20} /><span>{label}</span>
      {badge && <em className={s.badgeCount}>{badge}</em>}
      {arrow && <ChevronRight size={16} className={s.navArrow} />}
    </Link>
  );
}

function Sidebar({ open, onClose, path }) {
  return (
    <aside className={`${s.sidebar} ${open ? s.sidebarOpen : ""}`}>
      <div className={s.brand}>
        <span className={s.logo}><Disc3 size={20} /></span>
        <strong>New Project</strong>
        <Zap size={18} className={s.brandIcon} />
        <Tooltip content="ซ่อนเมนู" placement="right"><button className={s.iconBtn} aria-label="ปิดเมนู" onClick={onClose}><PanelLeft size={18} /></button></Tooltip>
      </div>
      <NavGroup title="เมนูหลัก">{navMain.map(i => <NavItem key={i.href} item={i} path={path} onNavigate={onClose} />)}</NavGroup>
      <NavGroup title="เพิ่มเติม">{navMore.map(i => <NavItem key={i.href} item={i} path={path} onNavigate={onClose} />)}</NavGroup>
      <NavGroup title="ลิงก์" defaultOpen={false}>{navLinks.map(i => <NavItem key={i.href} item={i} path={path} onNavigate={onClose} />)}</NavGroup>
    </aside>
  );
}

function Topbar({ onMenu, path, user, onLogout }) {
  const input = useRef(null);
  useEffect(() => {
    const onKey = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); input.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <header className={s.topbar}>
      <button className={`${s.iconBtn} ${s.menuBtn}`} aria-label="เปิดเมนู" onClick={onMenu}><PanelLeft size={18} /></button>
      <label className={s.search}>
        <Search size={18} />
        <input ref={input} type="search" placeholder="ค้นหา ..." aria-label="ค้นหา" />
        <kbd>⌘K</kbd>
      </label>
      <nav className={s.topNav} aria-label="เมนูด้านบน">
        {navTop.map(({ href, label }) => (
          <Link key={label} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <Tooltip content="การแจ้งเตือน" placement="bottom"><Link href="/mail" className={s.iconBtn} aria-label="การแจ้งเตือน"><Bell size={18} /><i className={s.ping} /></Link></Tooltip>
      <Tooltip placement="bottom" content={<TooltipCard title={user?.name}>{user?.email}</TooltipCard>}><Link href="/settings" className={s.avatar} aria-label="ตั้งค่าบัญชี">{user?.name?.slice(0, 2) || "พย"}</Link></Tooltip>
      <Tooltip content="ออกจากระบบ" placement="bottom"><button className={s.iconBtn} aria-label="ออกจากระบบ" onClick={onLogout}><LogOut size={18} /></button></Tooltip>
    </header>
  );
}

export const AUTH_KEY = "dashboard-auth";

export default function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [user, setUser] = useState(undefined);
  const isLogin = path === "/login";

  useEffect(() => {
    let u = null;
    try { u = JSON.parse(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY)); } catch {}
    setUser(u);
    if (!u && !isLogin) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [path, isLogin, router]);

  function logout() {
    try { localStorage.removeItem(AUTH_KEY); sessionStorage.removeItem(AUTH_KEY); } catch {}
    router.replace("/login");
  }

  if (isLogin) return children;
  if (!user) return <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", color: "#71717a" }}>กำลังตรวจสอบสิทธิ์...</div>;
  return (
    <div className={s.shell}>
      <Sidebar open={menu} onClose={() => setMenu(false)} path={path} />
      {menu && <div className={s.scrim} onClick={() => setMenu(false)} />}
      <div className={s.content}>
        <Topbar onMenu={() => setMenu(true)} path={path} user={user} onLogout={logout} />
        {children}
      </div>
    </div>
  );
}
