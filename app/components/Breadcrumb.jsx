"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Ellipsis, House } from "lucide-react";
import { DropdownMenu } from "./Select";
import { navLinks, navMain, navMore, navTop } from "../nav";
import s from "./Breadcrumb.module.css";
import Tooltip from "./Tooltip";

// only show a tooltip when the label is likely truncated (max-width 220px)
const long = label => (typeof label === "string" && label.length > 24 ? label : null);

const SEPARATORS = { chevron: <ChevronRight size={14} />, slash: "/", dot: "•" };

/**
 * <Breadcrumb items={[{ label, href? | onClick?, icon? }]} separator="chevron|slash|dot" variant="plain|contained"
 *             maxItems={4} home />
 * The last item is the current page. When there are more than maxItems, the middle collapses into “…”.
 */
export default function Breadcrumb({ items, separator = "chevron", variant = "plain", maxItems = 4, home = false, label = "เส้นทาง", className = "" }) {
  const all = home ? [{ label: "หน้าแรก", href: "/", icon: House, iconOnly: true }, ...items] : items;
  let shown = all, hidden = [];
  if (all.length > maxItems && maxItems >= 3) {
    hidden = all.slice(1, all.length - (maxItems - 2));
    shown = [all[0], { collapsed: true }, ...all.slice(all.length - (maxItems - 2))];
  }
  const sep = SEPARATORS[separator] ?? separator;
  const router = useRouter();

  return (
    <nav aria-label={label} className={`${s.nav} ${s[variant]} ${className}`}>
      <ol className={s.list}>
        {shown.map((it, i) => {
          const last = i === shown.length - 1;
          return (
            <li key={it.collapsed ? "…" : `${it.label}-${i}`} className={s.item}>
              {it.collapsed ? (
                <DropdownMenu align="start" label="หน้าที่ซ่อนอยู่" width={220}
                  trigger={<button type="button" className={s.more} aria-label={`แสดงอีก ${hidden.length} หน้า`}><Ellipsis size={16} /></button>}
                  items={hidden.map(h => ({ label: h.label, icon: h.icon ? <h.icon size={15} /> : undefined, disabled: !h.href, onClick: () => router.push(h.href) }))} />
              ) : last ? (
                <Tooltip content={long(it.label)}><span className={s.current} aria-current="page" tabIndex={long(it.label) ? 0 : undefined}>{it.icon && <it.icon size={15} aria-hidden="true" />}{!it.iconOnly && <span>{it.label}</span>}</span></Tooltip>
              ) : it.onClick ? (
                <Tooltip content={long(it.label)}><button type="button" className={s.link} onClick={it.onClick}>
                  {it.icon && <it.icon size={15} aria-hidden="true" />}<span>{it.label}</span>
                </button></Tooltip>
              ) : it.href ? (
                <Tooltip content={it.iconOnly ? it.label : long(it.label)}><Link href={it.href} className={s.link} aria-label={it.iconOnly ? it.label : undefined}>
                  {it.icon && <it.icon size={15} aria-hidden="true" />}{!it.iconOnly && <span>{it.label}</span>}
                </Link></Tooltip>
              ) : (
                <span className={s.text}>{it.icon && <it.icon size={15} aria-hidden="true" />}<span>{it.label}</span></span>
              )}
              {!last && <span className={s.sep} aria-hidden="true">{sep}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const ROUTES = [...navMain, ...navMore, ...navLinks, ...navTop];
const GROUP = path => navMain.some(n => n.href === path) ? "เมนูหลัก" : navMore.some(n => n.href === path) ? "เพิ่มเติม" : navLinks.some(n => n.href === path) ? "ลิงก์" : null;

/** Breadcrumb built from the current URL + nav.js labels. Extra trailing items (e.g. a record) can be appended. */
export function AutoBreadcrumb({ extra = [], ...props }) {
  const path = usePathname();
  const route = ROUTES.find(r => r.href === path);
  const items = [{ label: "แดชบอร์ด", href: "/", icon: House }];
  if (path !== "/" && route) {
    const g = GROUP(path);
    if (g) items.push({ label: g });
    items.push({ label: route.label, href: extra.length ? path : undefined, icon: route.icon });
  }
  return <Breadcrumb items={[...items, ...extra]} {...props} />;
}
