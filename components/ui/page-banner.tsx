import IconTile, { type Tone } from "@/components/ui/icon-tile";
import { cn } from "@/lib/utils";

export type BannerStat = { value: number | string; label: string; className?: string };

type Props = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tone: Tone;
  title: string;
  subtitle?: React.ReactNode;
  stats?: BannerStat[];
  /** ปุ่มหรือตัวเลือกด้านขวา */
  children?: React.ReactNode;
  className?: string;
};

/**
 * แบนเนอร์หัวหน้าเพจ ใช้ร่วมกันทุกหัวข้อ
 * ห้ามใส่ z-index / transform / filter ที่กล่องนี้ ไม่งั้นหน้าต่างป๊อปอัปของปุ่มข้างในจะถูกขังไว้
 */
export default function PageBanner({ icon, tone, title, subtitle, stats, children, className }: Props) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-r from-[#02103a] via-[#083a8f] to-[#0b78d0] p-5 text-white shadow-lg sm:px-7",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <IconTile icon={icon} tone={tone} className="h-14 w-14 rounded-2xl" iconClassName="h-10 w-10" />
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-tight [text-shadow:0_0_22px_rgb(56_200_255/0.65)] sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-1 text-xs font-semibold text-cyan-200">{subtitle}</p>}
        </div>
      </div>

      {stats && (
        <dl className="grid w-full auto-cols-fr grid-flow-col gap-2 sm:w-auto">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse justify-end rounded-xl border border-white/20 bg-white/10 px-2 py-2 text-center sm:min-w-24 sm:px-3"
            >
              <dt className="mt-1 text-[10px] font-semibold leading-tight text-white/80 sm:text-[11px]">{s.label}</dt>
              <dd className={cn("font-display text-xl font-extrabold leading-none sm:text-2xl", s.className)}>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

/** สีตัวเลขบนพื้นกรมท่า */
export const BANNER_COLORS = {
  plain: "text-white",
  gold: "text-[#ffc83d]",
  green: "text-emerald-300",
  red: "text-rose-300",
  violet: "text-violet-300",
} as const;

/** ปุ่มบนแบนเนอร์ : แบบโปร่งและแบบเน้น */
export const bannerButton =
  "flex items-center gap-2 rounded-lg border border-white/40 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-60";
export const bannerButtonPrimary =
  "flex items-center gap-2 rounded-lg border border-[#ffc83d] bg-[#ffc83d] px-4 py-2.5 text-sm font-bold text-slate-900 shadow-md transition-opacity hover:opacity-90 disabled:opacity-60";
