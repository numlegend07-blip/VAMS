import Image from "next/image";
import { Activity, BarChart3, BellRing, Droplets, LogIn, MapPinned, Wrench, type LucideIcon } from "lucide-react";

import HeroScene from "@/components/welcome/hero-scene";

export const metadata = { title: "VAMS · การประปาส่วนภูมิภาค เขต 10" };

// ไอคอนความสามารถของระบบ ฝั่งละ 3 ขนาบปุ่มเข้าสู่ระบบ (ไม่มีตัวหนังสือ ให้ภาพสื่อความหมายเอง)
const LEFT: [LucideIcon, string][] = [
  [MapPinned, "แผนที่จุดติดตั้ง"],
  [Activity, "สถานะวาล์ว"],
  [Wrench, "บันทึกซ่อมบำรุง"],
];
const RIGHT: [LucideIcon, string][] = [
  [BarChart3, "รายงานและสถิติ"],
  [BellRing, "แจ้งเตือน"],
  [Droplets, "ลดน้ำสูญเสีย"],
];

function Dock({ items, className }: { items: [LucideIcon, string][]; className: string }) {
  return (
    <ul className={`welcome-in flex gap-2 rounded-full border border-cyan-200/35 bg-[#031a52]/65 p-1.5 shadow-[0_10px_34px_rgb(2_16_60/0.55),inset_0_1px_0_rgb(255_255_255/0.2)] backdrop-blur-md [animation-delay:0.9s] sm:gap-3 sm:p-2 ${className}`}>
      {items.map(([Icon, label]) => (
        <li
          key={label}
          title={label}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-cyan-200/50 bg-linear-to-b from-sky-400/35 to-blue-700/45 shadow-[0_0_16px_rgb(56_200_255/0.35)] sm:h-14 sm:w-14"
        >
          <Icon className="h-5 w-5 text-cyan-50 sm:h-7 sm:w-7" strokeWidth={2} aria-label={label} />
        </li>
      ))}
    </ul>
  );
}

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const idle = (await searchParams).reason === "idle";

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden [contain:paint] bg-[#06348c] text-white">
      <HeroScene />

      {/* จอแนวนอน : โลโก้คู่กับชื่อระบบที่มุมซ้ายบน · จอมือถือ : เรียงกลางจากบนลงล่าง */}
      <header className="welcome-in relative z-10 flex flex-col items-center gap-3 p-4 text-center [animation-delay:0.3s] sm:flex-row sm:gap-7 sm:self-start sm:p-7 sm:text-left">
        <span className="relative block shrink-0">
          <span aria-hidden className="absolute -inset-5 rounded-full bg-cyan-300/45 blur-2xl" />
          <span aria-hidden className="hero-spin absolute -inset-2.5 rounded-full border-2 border-dashed border-cyan-200/80" />
          <Image
            src="/pwa-logo.jpg"
            alt="VAMS"
            width={480}
            height={480}
            priority
            className="relative h-22 w-22 rounded-full shadow-[0_14px_44px_rgb(2_16_60/0.6)] ring-4 ring-white/85 sm:h-[clamp(7rem,21vh,13rem)] sm:w-[clamp(7rem,21vh,13rem)]"
          />
        </span>

        <div className="min-w-0">
          <h1 className="text-[1.35rem] font-extrabold leading-tight tracking-tight [text-shadow:0_2px_4px_rgb(1_10_45/0.85),0_0_26px_rgb(56_200_255/0.55)] sm:text-[clamp(1.5rem,2.9vw,3rem)]">
            ระบบบริหารจัดการ <span className="whitespace-nowrap text-cyan-200">Control Valve</span>
          </h1>
          <span aria-hidden className="mx-auto my-2 block h-1 w-40 rounded-full bg-linear-to-r from-cyan-300 via-sky-400 to-transparent sm:mx-0 sm:my-3 sm:w-3/4" />
          <p className="inline-block rounded-full border border-cyan-200/50 bg-linear-to-r from-[#0b5fd6]/90 to-[#0a2f86]/70 px-4 py-1 text-sm font-bold tracking-wide shadow-[0_8px_24px_rgb(2_16_60/0.5),inset_0_1px_0_rgb(255_255_255/0.3)] sm:px-6 sm:py-1.5 sm:text-[clamp(1rem,1.7vw,1.6rem)]">
            การประปาส่วนภูมิภาค เขต 10
          </p>
        </div>
      </header>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-4 px-4 pb-6 sm:pb-8 lg:gap-x-8">
        {idle && (
          <p className="welcome-in order-0 flex w-full justify-center">
            <span className="rounded-full border border-amber-200/60 bg-amber-100/95 px-4 py-1.5 text-center text-xs font-semibold text-amber-900 shadow-lg">
              ออกจากระบบอัตโนมัติเนื่องจากไม่มีการใช้งานนานเกิน 30 นาที
            </span>
          </p>
        )}

        <Dock items={LEFT} className="order-1" />

        <div className="welcome-in order-3 flex w-full justify-center [animation-delay:1.1s] lg:order-2 lg:w-auto">
          <div className="relative">
            <span aria-hidden className="cta-ring pointer-events-none absolute inset-0 rounded-full border-4 border-amber-300" />
            {/* ใช้ <a> ธรรมดาเพื่อให้โหลดหน้าใหม่ทั้งหน้า : /enter เป็น route handler ที่ตั้งคุกกี้แล้ว redirect ไม่ควรผ่าน client router ของ Next */}
            <a
              href="/enter"
              autoFocus
              className="relative inline-flex min-h-16 items-center gap-3 rounded-full border-4 border-white bg-linear-to-b from-orange-500 to-orange-600 px-10 text-2xl font-extrabold tracking-wide text-white shadow-[0_14px_44px_rgb(120_45_0/0.6),0_0_32px_rgb(253_186_116/0.75)] transition duration-300 [text-shadow:0_1px_2px_rgb(124_45_18/0.5)] hover:-translate-y-0.5 hover:from-orange-400 hover:to-orange-500 sm:px-12"
            >
              <LogIn className="h-7 w-7" strokeWidth={2.8} />
              เข้าสู่ระบบ
            </a>
          </div>
        </div>

        <Dock items={RIGHT} className="order-2 lg:order-3" />
      </div>
    </main>
  );
}
