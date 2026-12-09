import base from "./dashboard.module.css";
import u from "./ui.module.css";
import { AutoBreadcrumb } from "./components/Breadcrumb";

export default function PageHead({ icon: I, title, desc, children, breadcrumb = true }) {
  return (
    <div className={u.head}>
      {breadcrumb && <AutoBreadcrumb className={u.crumb} />}
      <span className={base.circleIcon}><I size={18} /></span>
      <h1>{title}</h1>
      {children && <div className={u.headActions}>{children}</div>}
      {desc && <p>{desc}</p>}
    </div>
  );
}

export const initials = name => name.replace(/^(นพ\.|พญ\.|นาง|นาย|น\.ส\.)\s*/, "").slice(0, 2);
