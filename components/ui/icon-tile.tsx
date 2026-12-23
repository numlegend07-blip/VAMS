import { cn } from "@/lib/utils";

/** สีไล่เฉดของกรอบไอคอน ใช้ร่วมกันทั้งแถบเมนู แถบบน หัวการ์ด และการ์ดสรุป */
export const TONES = {
  blue: "from-[#38bdf8] to-[#1d4ed8] shadow-blue-500/45",
  cyan: "from-[#22d3ee] to-[#0e7490] shadow-cyan-500/45",
  emerald: "from-[#34d399] to-[#047857] shadow-emerald-500/45",
  violet: "from-[#a78bfa] to-[#5b21b6] shadow-violet-500/45",
  red: "from-[#fb7185] to-[#b91c1c] shadow-red-500/45",
  amber: "from-[#fbbf24] to-[#ea580c] shadow-orange-500/45",
  pink: "from-[#f472b6] to-[#be185d] shadow-pink-500/45",
  indigo: "from-[#818cf8] to-[#3730a3] shadow-indigo-500/45",
  slate: "from-[#94a3b8] to-[#334155] shadow-slate-500/45",
} as const;

export type Tone = keyof typeof TONES;

type Props = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tone?: Tone;
  /** ขนาดและความโค้งของกรอบ */
  className?: string;
  iconClassName?: string;
};

/** กรอบไอคอนนูนเงา : พื้นไล่สี ขอบสว่าง และแสงสะท้อนด้านบน */
export default function IconTile({ icon: Icon, tone = "blue", className = "h-10 w-10 rounded-xl", iconClassName = "h-6 w-6" }: Props) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center bg-linear-to-br text-white shadow-md ring-1 ring-inset ring-white/40",
        TONES[tone],
        className
      )}
    >
      <span aria-hidden className="absolute inset-x-1 top-0.5 h-2/5 rounded-full bg-linear-to-b from-white/45 to-transparent" />
      <Icon className={cn("relative drop-shadow-[0_2px_2px_rgb(0_0_0/0.3)]", iconClassName)} strokeWidth={2.25} />
    </span>
  );
}
