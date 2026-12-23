import type { Tone } from "@/components/ui/icon-tile";
import {
  BranchIcon,
  GaugeIcon,
  GearIcon,
  HistoryIcon,
  ManualIcon,
  MapIcon,
  PmIcon,
  ReportIcon,
  ValveIcon,
  type VamsIcon,
} from "@/components/ui/vams-icons";

export type MenuItem = {
  label: string;
  href: string;
  icon: VamsIcon;
  tone: Tone;
  /** ใช้ได้เฉพาะผู้ดูแลระบบ */
  adminOnly?: boolean;
  /** ถ้ากำหนด คนที่ไม่ใช่ผู้ดูแลจะยังเห็นเมนูแบบกดไม่ได้พร้อมป้ายนี้ (ไม่กำหนด = ซ่อน) */
  lockedBadge?: string;
};

export type MenuSection = { label: string; items: MenuItem[] };

// รายการเมนูอยู่ที่เดียว : แถบข้างและแถบบนใช้ไอคอนและสีชุดเดียวกัน
export const MENU_SECTIONS: MenuSection[] = [
  {
    label: "เมนูหลัก",
    items: [
      { label: "แดชบอร์ด", href: "/valves", icon: GaugeIcon, tone: "blue" },
      { label: "แผนที่จุดติดตั้ง", href: "/valves/map", icon: MapIcon, tone: "pink" },
    ],
  },
  {
    label: "รายงาน & ติดตาม",
    items: [
      { label: "บันทึกซ่อมบำรุง (PM)", href: "/valves/pm", icon: PmIcon, tone: "amber" },
      { label: "ประวัติการบำรุงรักษา", href: "/valves/history", icon: HistoryIcon, tone: "violet" },
      { label: "รายงาน", href: "/valves/reports", icon: ReportIcon, tone: "emerald" },
      { label: "ติดตามการอัปเดตสาขา", href: "/valves/activity", icon: BranchIcon, tone: "cyan", adminOnly: true },
    ],
  },
  {
    label: "ระบบ",
    items: [
      { label: "คู่มือการใช้งาน", href: "/valves/manual", icon: ManualIcon, tone: "indigo" },
      { label: "ตั้งค่า", href: "/valves/settings", icon: GearIcon, tone: "slate", adminOnly: true, lockedBadge: "สำหรับผู้ดูแลระบบ" },
    ],
  },
];

const ITEMS = MENU_SECTIONS.flatMap((s) => s.items);

/** เมนูของหน้าปัจจุบัน : หน้า /valves/<id> คือรายละเอียดวาล์ว ไม่ใช่แดชบอร์ด */
export function findMenuItem(pathname: string): MenuItem | undefined {
  return ITEMS.find((m) => (m.href === "/valves" ? pathname === "/valves" : pathname.startsWith(m.href)));
}

export const VALVE_DETAIL = { icon: ValveIcon, tone: "blue" as Tone };
