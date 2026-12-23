"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { isSuperAdmin } from "@/lib/auth";
import { Profile } from "@/types";
import IconTile, { TONES } from "@/components/ui/icon-tile";
import { findMenuItem, MENU_SECTIONS } from "./menu";

type Props = {
  open?: boolean;
  onClose?: () => void;
  profile: Profile | null;
};

export default function Sidebar({ open = false, onClose, profile }: Props) {
  const pathname = usePathname();
  const admin = isSuperAdmin(profile?.employee_code);
  // หน้ารายละเอียดวาล์ว (/valves/<id>) ให้เมนูแดชบอร์ดสว่างอยู่
  const activeHref = findMenuItem(pathname)?.href ?? (pathname.startsWith("/valves/") ? "/valves" : null);

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" onClick={onClose} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-67 shrink-0 flex-col overflow-hidden bg-linear-to-b from-[#02103a] via-[#072f76] to-[#0a5fae] text-white shadow-2xl transition-transform duration-300 print:hidden md:sticky md:top-0 md:z-0 md:h-screen md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* แสงตกแต่ง */}
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />

        <Link href="/valves" onClick={onClose} className="relative flex shrink-0 flex-col items-center px-4 pb-3 pt-5 short:flex-row short:gap-3 short:pb-2 short:pt-2.5">
          <span className="relative block">
            <span aria-hidden className="absolute -inset-3 rounded-full bg-cyan-300/40 blur-xl" />
            <span aria-hidden className="hero-spin absolute -inset-1.5 rounded-full border-2 border-dashed border-cyan-200/80" />
            <Image src="/pwa-logo.jpg" alt="VAMS" width={192} height={192} priority className="relative h-24 w-24 rounded-full ring-2 ring-white/80 short:h-12 short:w-12" />
          </span>
          <span className="mt-3 text-center short:mt-0 short:text-left">
            <span className="block text-lg font-extrabold leading-none tracking-[0.3em] text-white [text-shadow:0_0_18px_rgb(56_200_255/0.8)]">VAMS</span>
            <span className="mt-1.5 block text-[10.5px] font-semibold tracking-wide text-sky-200/80">การประปาส่วนภูมิภาค เขต 10</span>
          </span>
        </Link>

        <div className="relative mx-5 h-px bg-linear-to-r from-transparent via-[#ffc83d]/70 to-transparent" />

        <nav className="relative min-h-0 flex-1 overflow-y-auto px-3.5 py-2">
          {MENU_SECTIONS.map((section) => (
            <div key={section.label} className="pt-2">
              <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/40">{section.label}</div>

              {section.items
                .filter((item) => admin || !item.adminOnly || item.lockedBadge)
                .map((item) => {
                  if (item.adminOnly && !admin) {
                    return (
                      <div key={item.href} className="mb-1 flex items-center gap-2.5 rounded-2xl px-2 py-1.5 text-[13.5px] font-medium text-white/40 short:py-1">
                        <span className="flex w-11 shrink-0 justify-center">
                          <IconTile icon={item.icon} tone={item.tone} className="h-10 w-10 rounded-xl opacity-40 grayscale" iconClassName="h-7 w-7" />
                        </span>
                        <span className="min-w-0 flex-1">{item.label}</span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-bold text-white/60">{item.lockedBadge}</span>
                      </div>
                    );
                  }
                  const active = item.href === activeHref;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative isolate mb-1 flex items-center gap-2.5 rounded-2xl px-2 py-1.5 transition-all duration-300 short:py-1",
                        active
                          ? "bg-white text-[14px] font-extrabold text-[#072f76] shadow-[0_12px_28px_-10px_rgb(0_0_0/0.65)]"
                          : "text-[13.5px] font-medium text-white/80 hover:translate-x-0.5 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {active && (
                        <>
                          <span className="absolute -left-3.5 top-1/2 h-2/3 w-1 -translate-y-1/2 rounded-r-full bg-[#ffc83d] shadow-[0_0_12px_2px_rgb(255_200_61/0.7)]" />
                          {/* แสงกวาดผ่านเมนูที่เลือก */}
                          <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl">
                            <span className="menu-shine absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-sky-200/70 to-transparent" />
                          </span>
                        </>
                      )}
                      <span className="relative flex w-11 shrink-0 justify-center">
                        {active && <span aria-hidden className={cn("absolute -inset-1 rounded-2xl bg-linear-to-br opacity-55 blur-md motion-safe:animate-pulse", TONES[item.tone])} />}
                        <IconTile
                          icon={item.icon}
                          tone={item.tone}
                          className={cn(
                            "transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]",
                            active ? "h-11 w-11 rounded-2xl" : "h-10 w-10 rounded-xl group-hover:-rotate-6 group-hover:scale-110"
                          )}
                          iconClassName={active ? "menu-float h-8 w-8" : "h-7 w-7"}
                        />
                      </span>
                      <span className="min-w-0 leading-snug">{item.label}</span>
                    </Link>
                  );
                })}
            </div>
          ))}
        </nav>

        {/* คลื่นน้ำเหนือป้ายสาขา */}
        <svg aria-hidden viewBox="0 0 268 56" preserveAspectRatio="none" className="relative -mb-2 h-10 w-full shrink-0 text-cyan-200 short:hidden">
          <path d="M0 30C34 16 62 16 96 28S162 46 196 32 246 14 268 22V56H0Z" fill="currentColor" opacity="0.14" />
          <path d="M0 40C40 28 72 34 108 42S178 52 214 40 252 32 268 36V56H0Z" fill="currentColor" opacity="0.16" />
        </svg>

        <div className="relative shrink-0 p-4 pt-2 short:px-3 short:pb-2">
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 short:py-1.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-sky-300 to-sky-600 text-white">
              <Building2 className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-white">
                {profile?.role === "region_admin" ? "การประปาส่วนภูมิภาค เขต 10" : (profile?.branch?.name ?? "การประปาส่วนภูมิภาค")}
              </div>
              <div className="truncate text-[10px] text-white/60">{profile?.role === "region_admin" ? "ภาพรวมทุกสาขา" : "เขต 10"}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
