"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Menu, RotateCw, UserRound, LogOut, KeyRound } from "lucide-react";

import ThemeToggle from "./theme-toggle";
import Clock from "./clock";
import NotificationBell from "./notification-bell";
import { clearEntryCookie } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types";
import IconTile from "@/components/ui/icon-tile";
import { findMenuItem, VALVE_DETAIL } from "./menu";
import { DueValve } from "@/lib/data/pm-history";

const TITLES: Record<string, string> = {
  "/valves": "แดชบอร์ดภาพรวม",
  "/valves/map": "แผนที่จุดติดตั้ง",
  "/valves/pm": "บันทึกข้อมูลการบำรุงรักษา",
  "/valves/history": "ประวัติการบำรุงรักษา",
  "/valves/reports": "รายงาน",
  "/valves/manual": "คู่มือการใช้งาน",
  "/valves/activity": "ติดตามการอัปเดตข้อมูล",
  "/valves/settings": "ตั้งค่า",
};

const RESERVED_SUBROUTES = [
  "/valves/map",
  "/valves/pm",
  "/valves/history",
  "/valves/reports",
  "/valves/manual",
  "/valves/activity",
  "/valves/settings",
];

type Props = {
  onMenuClick?: () => void;
  profile: Profile | null;
  dueValves: DueValve[];
};

export default function Navbar({ onMenuClick, profile, dueValves }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const isDetail = pathname.startsWith("/valves/") && !RESERVED_SUBROUTES.some((route) => pathname.startsWith(route));
  const title = TITLES[pathname] ?? (isDetail ? "รายละเอียดวาล์ว" : "VAMS");
  const page = findMenuItem(pathname) ?? VALVE_DETAIL;

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearEntryCookie();
    // โหลดใหม่ทั้งหน้าเพื่อให้สถานะล็อกอินมีผลทันที
    window.location.assign("/welcome");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-surface px-4 shadow-sm after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-linear-to-r after:from-[#0b6fcc] after:via-[#22d3ee] after:to-[#ffc83d] print:hidden md:px-5">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="เปิดเมนู"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground/70 transition-colors hover:border-primary hover:text-primary md:hidden"
      >
        <Menu className="h-4.5 w-4.5" strokeWidth={2.25} />
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <IconTile icon={page.icon} tone={page.tone} className="hidden h-11 w-11 rounded-2xl sm:flex" iconClassName="h-8 w-8" />
        <div className="min-w-0">
          <div className="truncate text-base font-extrabold leading-tight text-foreground">{title}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            VAMS — ระบบบริหารจัดการ Control Valve การประปาส่วนภูมิภาค เขต 10
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Clock />

        <NotificationBell dueValves={dueValves} />

        <button
          type="button"
          onClick={() => router.refresh()}
          title="รีเฟรช"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground/70 transition-colors hover:border-primary hover:text-primary"
        >
          <RotateCw className="h-4 w-4" strokeWidth={2.25} />
        </button>

        <ThemeToggle />

        <div className="ml-1 flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <UserRound className="h-4 w-4" strokeWidth={2.25} />
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="max-w-32 truncate text-xs font-semibold text-foreground">
              {profile?.full_name ?? "ผู้ใช้งาน"}
            </div>
            <div className="max-w-32 truncate text-[10px] text-muted-foreground">
              {profile?.role === "region_admin" ? "เขต 10" : profile?.branch?.name ?? "-"}
            </div>
          </div>

          <Link
            href="/change-password"
            title="เปลี่ยนรหัสผ่าน"
            aria-label="เปลี่ยนรหัสผ่าน"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary-subtle hover:text-primary"
          >
            <KeyRound className="h-3.75 w-3.75" strokeWidth={2.25} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="ออกจากระบบ"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-danger-subtle hover:text-danger"
          >
            <LogOut className="h-3.75 w-3.75" strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </header>
  );
}
