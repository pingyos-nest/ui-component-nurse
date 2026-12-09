import {
  AppWindow, BellRing, ChevronsLeftRight, ListCollapse, Loader, MessageSquareText, Navigation, ListFilter, PanelsTopLeft, SquareCheck, TriangleAlert,  BookOpen, Calendar, CalendarRange, ClipboardList, Cloud, Contact, FileBarChart, FileText, LayoutDashboard, LayoutGrid,
  LifeBuoy, Mail, Table2, MessageSquare, MessagesSquare, Newspaper, Settings, Users,
} from "lucide-react";

export const navMain = [
  { href: "/", label: "แดชบอร์ด", icon: LayoutDashboard },
  { href: "/projects", label: "โครงการ", icon: LayoutGrid, arrow: true },
  { href: "/notes", label: "บันทึก", icon: FileText, arrow: true },
  { href: "/files", label: "ไฟล์", icon: Cloud, arrow: true },
  { href: "/chats", label: "แชท", icon: MessageSquare, arrow: true },
  { href: "/mail", label: "อีเมล", icon: Mail, arrow: true, badge: 2 },
  { href: "/users", label: "ผู้ใช้", icon: Users },
  { href: "/calendar", label: "ปฏิทิน", icon: Calendar, arrow: true },
  { href: "/knowledge", label: "คลังความรู้", icon: BookOpen },
  { href: "/clients", label: "ผู้รับบริการ", icon: Contact },
  { href: "/forms", label: "แบบฟอร์ม", icon: ClipboardList },
  { href: "/datepicker", label: "Date Picker", icon: CalendarRange },
  { href: "/table", label: "ตาราง", icon: Table2 },
  { href: "/modal", label: "Modal", icon: AppWindow },
  { href: "/toast", label: "Toast", icon: BellRing },
  { href: "/tabs", label: "Tabs", icon: PanelsTopLeft },
  { href: "/select", label: "Dropdown / Select", icon: ListFilter },
  { href: "/choice", label: "Checkbox / Radio", icon: SquareCheck },
  { href: "/alert", label: "Alert / Badge", icon: TriangleAlert },
  { href: "/pagination", label: "Pagination", icon: ChevronsLeftRight },
  { href: "/breadcrumb", label: "Breadcrumb", icon: Navigation },
  { href: "/tooltip", label: "Tooltip", icon: MessageSquareText },
  { href: "/accordion", label: "Accordion", icon: ListCollapse },
  { href: "/progress", label: "Progress / Skeleton", icon: Loader },
  { href: "/messenger", label: "ข้อความ", icon: MessagesSquare },
];
export const navMore = [
  { href: "/settings", label: "ตั้งค่า", icon: Settings },
  { href: "/reports", label: "รายงาน", icon: FileBarChart },
];
export const navLinks = [{ href: "/guide", label: "คู่มือการใช้งาน", icon: BookOpen }];
export const navTop = [
  { href: "/", label: "แดชบอร์ด", icon: LayoutDashboard },
  { href: "/news", label: "ข่าวสาร", icon: Newspaper },
  { href: "/support", label: "ช่วยเหลือ", icon: LifeBuoy },
  { href: "/reports", label: "เพิ่มเติม", icon: FileBarChart },
];

