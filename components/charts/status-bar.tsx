import { EFFECTIVE_STATUS_COLORS, EFFECTIVE_STATUS_NAME, EffectiveStatus, getEffectiveStatus } from "@/lib/valve-effective-status";
import { ValveWithBranch } from "@/types";

// ชิ้นส่วนร่วมของกราฟบนแดชบอร์ด : ลำดับสีเดียวกันทุกกราฟ และมีตัวเลขกำกับเสมอ ไม่ให้สีสื่อความหมายอย่างเดียว
export const STATUS_ORDER: EffectiveStatus[] = ["ใช้งาน", "ไม่ได้ใช้งาน", "ชำรุด"];

export type StatusCounts = Record<EffectiveStatus, number>;

export function countStatus(valves: ValveWithBranch[]): StatusCounts {
  const counts: StatusCounts = { ใช้งาน: 0, ไม่ได้ใช้งาน: 0, ชำรุด: 0 };
  for (const v of valves) counts[getEffectiveStatus(v)]++;
  return counts;
}

export function StatusLegend({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground ${className}`}>
      {STATUS_ORDER.map((status) => (
        <span key={status} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: EFFECTIVE_STATUS_COLORS[status] }} />
          {EFFECTIVE_STATUS_NAME[status]}
        </span>
      ))}
    </div>
  );
}

/** แท่งแนวนอนซ้อนตามสถานะ : ความยาวรวมเทียบกับกลุ่มที่มากที่สุด */
export function StatusBar({ counts, max }: { counts: StatusCounts; max: number }) {
  const total = STATUS_ORDER.reduce((sum, s) => sum + counts[s], 0);
  return (
    <span className="block h-3.5 min-w-0 flex-1 rounded-r bg-surface-muted">
      <span className="flex h-full gap-0.5 overflow-hidden rounded-r transition-[width] duration-700" style={{ width: `${max ? (total / max) * 100 : 0}%` }}>
        {STATUS_ORDER.filter((s) => counts[s] > 0).map((s) => (
          <span key={s} className="h-full min-w-1 basis-0" style={{ flexGrow: counts[s], background: EFFECTIVE_STATUS_COLORS[s] }} />
        ))}
      </span>
    </span>
  );
}

/** กล่องตัวเลขตอนชี้เมาส์/โฟกัสที่แถว (ตัวครอบต้องมีคลาส group relative) */
export function StatusTip({ title, counts }: { title: string; counts: StatusCounts }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/3 z-10 hidden w-max rounded-lg border border-border bg-surface px-3 py-2 text-left text-xs shadow-lg group-hover:block group-focus-visible:block">
      <span className="block font-bold text-foreground">{title}</span>
      {STATUS_ORDER.map((s) => (
        <span key={s} className="mt-1 flex items-center gap-1.5 text-muted-foreground">
          <span className="h-2 w-2 rounded-sm" style={{ background: EFFECTIVE_STATUS_COLORS[s] }} />
          {EFFECTIVE_STATUS_NAME[s]}
          <span className="ml-auto pl-3 font-bold text-foreground">{counts[s]}</span>
        </span>
      ))}
    </span>
  );
}
