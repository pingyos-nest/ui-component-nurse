"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import s from "./Button.module.css";

const ICON = { sm: 15, md: 17, lg: 19 };

/**
 * <Button variant="primary|secondary|outline|ghost|danger" size="sm|md|lg"
 *         loading? disabled? iconStart? iconEnd? fullWidth? href? as? type="button">บันทึก</Button>
 * - `href` renders next/link; `as` renders any element/component (e.g. as="span").
 * - `loading` shows a spinner, sets aria-busy and disables the button.
 */
export const Button = forwardRef(function Button(
  { variant = "secondary", size = "md", loading = false, disabled, iconStart, iconEnd, fullWidth, href, as, type = "button", className = "", children, onClick, ...rest },
  ref
) {
  const cls = `${s.btn} ${s[variant] || ""} ${s[size] || ""} ${fullWidth ? s.full : ""} ${className}`;
  const inactive = disabled || loading;
  const content = (
    <>
      {loading ? <Loader2 size={ICON[size]} className={s.spin} aria-hidden="true" /> : iconStart && <span className={s.ic} aria-hidden="true">{iconStart}</span>}
      {children != null && children !== false && <span className={s.label}>{children}</span>}
      {iconEnd && !loading && <span className={s.ic} aria-hidden="true">{iconEnd}</span>}
    </>
  );
  const common = { ref, className: cls, "aria-busy": loading || undefined, "data-loading": loading || undefined, ...rest };

  if (href || (as && as !== "button")) {
    const Comp = as || Link;
    return (
      <Comp {...common} href={inactive ? undefined : href} aria-disabled={inactive || undefined} tabIndex={inactive ? -1 : rest.tabIndex}
        onClick={inactive ? e => e.preventDefault() : onClick}>
        {content}
      </Comp>
    );
  }
  return <button {...common} type={type} disabled={inactive} onClick={onClick}>{content}</button>;
});

/**
 * <IconButton aria-label="แก้ไข" variant="ghost" size="md" shape="circle|rounded" icon={<Pencil/>} />
 * aria-label is required (icon-only buttons need an accessible name).
 */
export const IconButton = forwardRef(function IconButton({ icon, children, variant = "ghost", size = "md", shape = "circle", className = "", ...rest }, ref) {
  if (process.env.NODE_ENV !== "production" && !rest["aria-label"] && !rest["aria-labelledby"]) console.warn("IconButton: aria-label is required");
  return (
    <Button ref={ref} variant={variant} size={size} className={`${s.iconOnly} ${shape === "rounded" ? s.rounded : ""} ${className}`} title={rest.title ?? rest["aria-label"]} {...rest}>
      {icon || children}
    </Button>
  );
});

/**
 * <ButtonGroup attached? aria-label="มุมมอง"> <Button/> <Button/> </ButtonGroup>
 * attached=true joins buttons into a segmented control; otherwise spaced row.
 */
export function ButtonGroup({ attached = false, vertical = false, className = "", children, ...rest }) {
  return (
    <div role="group" className={`${s.group} ${attached ? s.attached : ""} ${vertical ? s.vertical : ""} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export default Button;
