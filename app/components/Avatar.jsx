"use client";

import { useEffect, useState } from "react";
import { initials } from "../page-head";
import s from "./Avatar.module.css";

const STATUS = { online: "ออนไลน์", busy: "ไม่ว่าง", away: "ไม่อยู่", offline: "ออฟไลน์" };
const PALETTE = 8; // number of color slots defined in Avatar.module.css

/** Deterministic palette slot (0..7) from a name string. */
export function colorIndex(name = "") {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h % PALETTE;
}

/**
 * <Avatar name="สมชาย ใจดี" src? alt? size="xs|sm|md|lg|xl" shape="circle|rounded"
 *         status="online|busy|away|offline"? ring? />
 * Falls back to initials (from page-head `initials`) when src is missing or fails to load.
 * Background color is derived deterministically from `name`.
 */
export function Avatar({ name = "", src, alt, size = "md", shape = "circle", status, ring, className = "", style, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const showImg = src && !failed;
  const label = [alt || name, status && STATUS[status]].filter(Boolean).join(" – ");
  return (
    <span role="img" aria-label={label || "ผู้ใช้"} title={name || undefined}
      className={`${s.avatar} ${s[size] || ""} ${shape === "rounded" ? s.rounded : ""} ${ring ? s.ring : ""} ${className}`}
      data-c={colorIndex(name)} style={style} {...rest}>
      {showImg
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt="" className={s.img} onError={() => setFailed(true)} />
        : <span className={s.initials} aria-hidden="true">{name ? initials(name) : "?"}</span>}
      {status && <span className={s.status} data-status={status} aria-hidden="true" />}
    </span>
  );
}

/**
 * <AvatarGroup max={3} size="sm" label="ทีมพยาบาลเวรเช้า">{people.map(p => <Avatar key name/>)}</AvatarGroup>
 * Or pass `items=[{name, src}]`. Extra avatars collapse into "+N".
 */
export function AvatarGroup({ items, children, max = 4, size = "md", shape = "circle", label, className = "" }) {
  const list = items ? items.map((p, i) => <Avatar key={p.id ?? p.name ?? i} {...p} />) : [].concat(children).filter(Boolean);
  const shown = list.slice(0, max);
  const rest = list.length - shown.length;
  const hidden = items ? items.slice(max).map(p => p.name).join(", ") : "";
  return (
    <div role="group" aria-label={label || `${list.length} คน`} className={`${s.group} ${s[`g_${size}`] || ""} ${className}`}>
      {shown.map((el, i) => <AvatarSlot key={el.key ?? i} el={el} size={size} shape={shape} />)}
      {rest > 0 && (
        <span role="img" className={`${s.avatar} ${s[size]} ${shape === "rounded" ? s.rounded : ""} ${s.more} ${s.ring}`}
          aria-label={`และอีก ${rest} คน`} title={hidden || `อีก ${rest} คน`}>
          <span className={s.initials} aria-hidden="true">+{rest}</span>
        </span>
      )}
    </div>
  );
}
function AvatarSlot({ el, size, shape }) {
  return <Avatar {...el.props} size={size} shape={shape} ring />;
}

export default Avatar;
