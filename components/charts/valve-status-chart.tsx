"use client";

import { ChevronRight, Gauge } from "lucide-react";

import CardHeader from "@/components/ui/card-header";
import { countStatus, STATUS_ORDER } from "@/components/charts/status-bar";
import { EFFECTIVE_STATUS_COLORS, EFFECTIVE_STATUS_NAME, EffectiveStatus } from "@/lib/valve-effective-status";
import { ValveWithBranch } from "@/types";

type Props = {
  valves: ValveWithBranch[];
  onSelectStatus: (status: EffectiveStatus) => void;
};

/** มาตรวัดครึ่งวง : สัดส่วนสถานะ พร้อมตัวเลขหลักคือร้อยละที่พร้อมใช้งาน */
export default function ValveStatusChart({ valves, onSelectStatus }: Props) {
  const counts = countStatus(valves);
  const total = valves.length;
  const percent = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const segments = STATUS_ORDER.map((status, i) => ({
    status,
    start: total ? (STATUS_ORDER.slice(0, i).reduce((sum, s) => sum + counts[s], 0) / total) * 100 : 0,
    length: total ? (counts[status] / total) * 100 : 0,
  })).filter((s) => s.length > 0);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <CardHeader icon={Gauge} color="success" title="ความพร้อมใช้งาน" />

      <div className="relative mx-auto w-full max-w-72 px-4 pt-5">
        <svg viewBox="0 0 220 122" className="block w-full" role="img" aria-label={`พร้อมใช้งาน ${percent(counts["ใช้งาน"])} เปอร์เซ็นต์`}>
          <path d="M20 112A90 90 0 0 1 200 112" fill="none" stroke="var(--surface-muted)" strokeWidth="24" />
          {segments.map((s) => (
            <path
              key={s.status}
              d="M20 112A90 90 0 0 1 200 112"
              fill="none"
              stroke={EFFECTIVE_STATUS_COLORS[s.status]}
              strokeWidth="24"
              pathLength={100}
              strokeDasharray={`${Math.max(s.length - 0.7, 0.3)} 200`}
              strokeDashoffset={-s.start}
              className="transition-all duration-700"
            />
          ))}
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="font-display text-4xl font-extrabold leading-none text-foreground">{percent(counts["ใช้งาน"])}%</span>
          <span className="mt-1 text-[11px] text-muted-foreground">
            พร้อมใช้งาน {counts["ใช้งาน"]} จาก {total} ตัว
          </span>
        </div>
      </div>

      <ul className="mt-auto flex flex-col gap-1 p-3">
        {STATUS_ORDER.map((status) => (
          <li key={status}>
            <button
              type="button"
              onClick={() => onSelectStatus(status)}
              className="group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-surface-muted"
            >
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: EFFECTIVE_STATUS_COLORS[status] }} />
              <span className="text-foreground">{EFFECTIVE_STATUS_NAME[status]}</span>
              <span className="ml-auto font-bold tabular-nums text-foreground">{counts[status]}</span>
              <span className="w-11 text-right text-xs tabular-nums text-muted-foreground">{percent(counts[status])}%</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
