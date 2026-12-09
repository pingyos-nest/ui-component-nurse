"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./Tabs.module.css";
import Tooltip from "./Tooltip";

/**
 * <Tabs items={[{ id, label, icon?, badge?, disabled?, content }]} variant="underline|pills|segment|vertical"
 *       value? onChange? defaultValue? urlParam?="tab" keepMounted? fitted? />
 * - Controlled (value + onChange) or uncontrolled (defaultValue)
 * - urlParam syncs the selected tab to ?tab=… so links/refresh keep the tab
 * - Keyboard: ←/→ (↑/↓ for vertical), Home, End; disabled tabs are skipped
 */
export default function Tabs({ items, variant = "underline", value, onChange, defaultValue, urlParam, keepMounted = false, fitted = false, label = "แท็บ", className = "" }) {
  const uid = useId();
  const listRef = useRef(null);
  const first = items.find(i => !i.disabled)?.id;
  const [inner, setInner] = useState(defaultValue ?? first);
  const active = value ?? inner;
  const [visited, setVisited] = useState(() => new Set([active]));
  const [ink, setInk] = useState(null);
  const vertical = variant === "vertical";

  useEffect(() => {
    if (!urlParam) return;
    const fromUrl = new URLSearchParams(location.search).get(urlParam);
    if (fromUrl && items.some(i => i.id === fromUrl && !i.disabled)) select(fromUrl, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlParam]);

  // sliding indicator for underline / segment
  useEffect(() => {
    if (variant !== "underline" && variant !== "segment") return;
    const measure = () => {
      const el = listRef.current?.querySelector('[aria-selected="true"]');
      if (el) setInk({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [active, variant, items]);

  function select(id, writeUrl = true) {
    if (value === undefined) setInner(id);
    setVisited(v => new Set(v).add(id));
    onChange?.(id);
    if (urlParam && writeUrl) {
      const url = new URL(location.href);
      url.searchParams.set(urlParam, id);
      history.replaceState(null, "", url);
    }
  }

  function onKey(e) {
    const keys = vertical ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 };
    const enabled = items.filter(i => !i.disabled);
    let idx = enabled.findIndex(i => i.id === active);
    if (keys[e.key]) idx = (idx + keys[e.key] + enabled.length) % enabled.length;
    else if (e.key === "Home") idx = 0;
    else if (e.key === "End") idx = enabled.length - 1;
    else return;
    e.preventDefault();
    const id = enabled[idx].id;
    select(id);
    listRef.current.querySelector(`#${CSS.escape(`${uid}-t-${id}`)}`)?.focus();
    listRef.current.querySelector(`#${CSS.escape(`${uid}-t-${id}`)}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className={`${s.tabs} ${s[variant]} ${className}`}>
      <div className={s.listWrap}>
        <div ref={listRef} role="tablist" aria-label={label} aria-orientation={vertical ? "vertical" : "horizontal"}
          className={`${s.list} ${fitted ? s.fitted : ""}`} onKeyDown={onKey}>
          {items.map(({ id, label: l, icon: I, badge, disabled, iconOnly }) => (
            <Tooltip key={id} content={iconOnly ? l : null} placement="bottom">
            <button type="button" role="tab" id={`${uid}-t-${id}`} aria-controls={`${uid}-p-${id}`}
              aria-selected={active === id} tabIndex={active === id ? 0 : -1} disabled={disabled}
              className={s.tab} onClick={() => select(id)} aria-label={iconOnly ? l : undefined}>
              {I && <I size={17} aria-hidden="true" />}
              {!iconOnly && <span>{l}</span>}
              {badge != null && <em className={s.badge}>{badge}</em>}
            </button>
            </Tooltip>
          ))}
          {ink && <span className={s.ink} aria-hidden="true" style={{ transform: `translateX(${ink.left}px)`, width: ink.width }} />}
        </div>
      </div>
      {items.map(({ id, content }) => {
        const on = active === id;
        if (content == null) return null;
        if (!on && !(keepMounted && visited.has(id))) return null;
        return (
          <div key={id} role="tabpanel" id={`${uid}-p-${id}`} aria-labelledby={`${uid}-t-${id}`} tabIndex={0} hidden={!on} className={s.panel}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
