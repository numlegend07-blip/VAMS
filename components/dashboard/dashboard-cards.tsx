"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";

import IconTile, { type Tone } from "@/components/ui/icon-tile";
import { ValveBrokenIcon, ValveIcon, ValveOffIcon, ValveOkIcon, type VamsIcon } from "@/components/ui/vams-icons";
import { cn } from "@/lib/utils";
import { ValveWithBranch } from "@/types";
import { EffectiveStatus, getEffectiveStatus } from "@/lib/valve-effective-status";

type Props = {
  valves: ValveWithBranch[];
  /** สถานะที่ตารางละเอียดกำลังกรองอยู่ (null = ไม่ไฮไลต์การ์ดไหน) */
  selected: string | null;
  onSelect: (status: EffectiveStatus | "all") => void;
};

export default function DashboardCards({ valves, selected, onSelect }: Props) {
  const total = valves.length;

  const active = valves.filter((v) => getEffectiveStatus(v) === "ใช้งาน").length;
  const inactive = valves.filter((v) => getEffectiveStatus(v) === "ไม่ได้ใช้งาน").length;
  const broken = valves.filter((v) => getEffectiveStatus(v) === "ชำรุด").length;

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Card
        title="จำนวนวาล์ว"
        value={total}
        sub="ทั้งหมดในมุมมองนี้"
        percent={total > 0 ? 100 : 0}
        icon={ValveIcon}
        tone="blue"
        delay={0}
        active={selected === "all"}
        onClick={() => onSelect("all")}
      />
      <Card
        title="ใช้งาน"
        value={active}
        sub={`${pct(active)}% ของทั้งหมด`}
        percent={pct(active)}
        icon={ValveOkIcon}
        tone="emerald"
        delay={80}
        active={selected === "ใช้งาน"}
        onClick={() => onSelect("ใช้งาน")}
      />
      <Card
        title="ไม่ได้ใช้งาน"
        value={inactive}
        sub={`${pct(inactive)}% ของทั้งหมด`}
        percent={pct(inactive)}
        icon={ValveOffIcon}
        tone="violet"
        delay={160}
        active={selected === "ไม่ได้ใช้งาน"}
        onClick={() => onSelect("ไม่ได้ใช้งาน")}
      />
      <Card
        title="ชำรุด"
        value={broken}
        sub={`${pct(broken)}% ของทั้งหมด`}
        percent={pct(broken)}
        icon={ValveBrokenIcon}
        tone="red"
        delay={240}
        active={selected === "ชำรุด"}
        onClick={() => onSelect("ชำรุด")}
      />
    </div>
  );
}

/** ตัวเลขวิ่งขึ้นจากค่าเดิมไปค่าใหม่ (เครื่องที่ตั้งลดการเคลื่อนไหวจะแสดงค่าใหม่ทันที) */
function useCountUp(target: number) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const start = performance.now();
    const base = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const k = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      from.current = Math.round(base + (target - base) * (1 - (1 - k) ** 3));
      setShown(from.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

const CARD_TONES = {
  blue: "from-[#1d8be8] via-[#1560c8] to-[#0b327f]",
  emerald: "from-[#12b886] via-[#0b8f68] to-[#05553f]",
  violet: "from-[#8b6cf0] via-[#6b45d6] to-[#3d1f8f]",
  red: "from-[#f0525f] via-[#d42a3c] to-[#8a1224]",
} as const;

function Card({
  title,
  value,
  sub,
  percent,
  icon,
  tone,
  delay,
  active,
  onClick,
}: {
  title: string;
  value: number;
  sub: string;
  percent: number;
  icon: VamsIcon;
  tone: keyof typeof CARD_TONES & Tone;
  delay: number;
  active: boolean;
  onClick: () => void;
}) {
  const shown = useCountUp(value);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "card-in group relative overflow-hidden rounded-2xl bg-linear-to-br p-4 text-left text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-5",
        CARD_TONES[tone],
        active ? "ring-4 ring-[#ffc83d]" : "ring-1 ring-inset ring-white/25"
      )}
    >
      {/* วงแหวนและคลื่นตกแต่ง */}
      <span aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full border-[14px] border-white/10" />
      <svg aria-hidden viewBox="0 0 200 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full">
        <path d="M0 24C30 10 60 10 95 22S160 36 200 14V40H0Z" fill="#fff" opacity="0.12" />
        <path d="M0 32C40 22 80 26 120 32S175 34 200 26V40H0Z" fill="#fff" opacity="0.12" />
      </svg>

      <span className="relative flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="block text-xs font-bold tracking-wide text-white/85 sm:text-sm">{title}</span>
          <span className="font-display mt-1 block text-4xl font-extrabold leading-none tabular-nums [text-shadow:0_2px_6px_rgb(0_0_0/0.3)] sm:text-5xl">
            {shown}
          </span>
        </span>
        <IconTile
          icon={icon}
          tone={tone}
          className="h-12 w-12 rounded-2xl transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-rotate-6 group-hover:scale-110 sm:h-16 sm:w-16"
          iconClassName="h-9 w-9 sm:h-12 sm:w-12"
        />
      </span>

      <span className="relative mt-3 block h-1.5 overflow-hidden rounded-full bg-black/25">
        <span className="block h-full rounded-full bg-linear-to-r from-white/70 to-white transition-[width] duration-700" style={{ width: `${percent}%` }} />
      </span>
      <span className="relative mt-1.5 flex items-center justify-between gap-1 text-[11px] font-semibold text-white/85">
        {sub}
        <ChevronRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" strokeWidth={2.75} />
      </span>
    </button>
  );
}
