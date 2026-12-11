import {
  Activity, AppWindow, BellRing, BookOpen, Calendar, CalendarClock, CalendarRange, ChevronsLeftRight, CircleUserRound, ClipboardList, Cloud, Contact,
  CreditCard, FileBarChart, FileText, History, LayoutDashboard, LayoutGrid, Library, LifeBuoy, ListCollapse, ListFilter, Loader, Mail,
  MessageSquare, MessageSquareText, MessagesSquare, MousePointerClick, Navigation, Newspaper, PanelRight, PanelsTopLeft, Settings, SquareCheck,
  Table2, TextCursorInput, TriangleAlert, UserRound, Users,
} from "lucide-react";

/**
 * Sidebar navigation — every route appears exactly once.
 * `components: true` marks groups that are component demos (collapsed unless the current page is inside).
 */
export const navGroups = [
  {
    title: "ภาพรวม",
    items: [
      { href: "/", label: "แดชบอร์ด", icon: LayoutDashboard },
      { href: "/reports", label: "รายงาน", icon: FileBarChart },
    ],
  },
  {
    title: "งานพยาบาล",
    items: [
      { href: "/clients", label: "ผู้รับบริการ", icon: Contact },
      { href: "/patient-card", label: "การ์ดผู้ป่วย", icon: UserRound },
      { href: "/vital-signs", label: "สัญญาณชีพ", icon: Activity },
      { href: "/timeline", label: "Timeline / การให้ยา", icon: History },
      { href: "/shift-schedule", label: "ตารางเวร", icon: CalendarClock },
      { href: "/calendar", label: "ปฏิทิน", icon: Calendar, arrow: true },
      { href: "/forms", label: "แบบฟอร์มลงทะเบียน", icon: ClipboardList },
    ],
  },
  {
    title: "สื่อสาร",
    items: [
      { href: "/chats", label: "แชท", icon: MessageSquare, arrow: true },
      { href: "/messenger", label: "ส่งข้อความถึงทีม", icon: MessagesSquare },
      { href: "/mail", label: "อีเมล", icon: Mail, arrow: true, badge: 2 },
    ],
  },
  {
    title: "งานและเอกสาร",
    items: [
      { href: "/projects", label: "โครงการ", icon: LayoutGrid, arrow: true },
      { href: "/notes", label: "บันทึก", icon: FileText, arrow: true },
      { href: "/files", label: "ไฟล์", icon: Cloud, arrow: true },
      { href: "/knowledge", label: "คลังความรู้", icon: BookOpen },
      { href: "/users", label: "ผู้ใช้", icon: Users },
    ],
  },
  {
    title: "คอมโพเนนต์ · พื้นฐาน",
    components: true,
    items: [
      { href: "/docs", label: "ภาพรวมคอมโพเนนต์", icon: Library },
      { href: "/button", label: "Button", icon: MousePointerClick },
      { href: "/input", label: "Input / Textarea", icon: TextCursorInput },
      { href: "/card", label: "Card", icon: CreditCard },
      { href: "/avatar", label: "Avatar", icon: CircleUserRound },
      { href: "/alert", label: "Alert / Badge", icon: TriangleAlert },
      { href: "/tooltip", label: "Tooltip", icon: MessageSquareText },
    ],
  },
  {
    title: "คอมโพเนนต์ · ฟอร์ม",
    components: true,
    items: [
      { href: "/select", label: "Dropdown / Select", icon: ListFilter },
      { href: "/choice", label: "Checkbox / Radio", icon: SquareCheck },
      { href: "/datepicker", label: "Date Picker", icon: CalendarRange },
    ],
  },
  {
    title: "คอมโพเนนต์ · ข้อมูล",
    components: true,
    items: [
      { href: "/table", label: "ตาราง", icon: Table2 },
      { href: "/pagination", label: "Pagination", icon: ChevronsLeftRight },
      { href: "/progress", label: "Progress / Skeleton", icon: Loader },
    ],
  },
  {
    title: "คอมโพเนนต์ · โครงสร้าง",
    components: true,
    items: [
      { href: "/tabs", label: "Tabs", icon: PanelsTopLeft },
      { href: "/accordion", label: "Accordion", icon: ListCollapse },
      { href: "/breadcrumb", label: "Breadcrumb", icon: Navigation },
      { href: "/modal", label: "Modal", icon: AppWindow },
      { href: "/drawer", label: "Drawer", icon: PanelRight },
      { href: "/toast", label: "Toast", icon: BellRing },
    ],
  },
  {
    title: "ระบบ",
    items: [
      { href: "/settings", label: "ตั้งค่า", icon: Settings },
    ],
  },
];

/** Top bar links — pages that are not in the sidebar. */
export const navTop = [
  { href: "/news", label: "ข่าวสาร", icon: Newspaper },
  { href: "/guide", label: "คู่มือการใช้งาน", icon: BookOpen },
  { href: "/support", label: "ช่วยเหลือ", icon: LifeBuoy },
];

/** Every route with a label, for breadcrumbs and search. */
export const allRoutes = [...navGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title }))), ...navTop];
