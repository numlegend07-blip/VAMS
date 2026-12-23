"use client";

import { useState } from "react";
import { Layers } from "lucide-react";

import CardHeader from "@/components/ui/card-header";
import { countStatus, StatusBar, StatusLegend, StatusTip } from "@/components/charts/status-bar";
import { buildGroups, Dimension, DIMENSIONS } from "@/lib/valve-groups";
import { cn } from "@/lib/utils";
import { ValveWithBranch } from "@/types";

const MAX_ROWS = 7;

type Props = {
  valves: ValveWithBranch[];
  onSelect: (dimension: Dimension, key: string) => void;
};

export default function ValveCompositionChart({ valves, onSelect }: Props) {
  const [dimension, setDimension] = useState<Dimension>("brand");

  const all = buildGroups(valves, dimension);
  // ยี่ห้อ/ชนิด/ขนาดมีได้หลายค่า : เก็บกลุ่มใหญ่สุดไว้ ที่เหลือรวมเป็น "อื่นๆ"
  const keep = new Set([...all].sort((a, b) => b.valves.length - a.valves.length).slice(0, MAX_ROWS).map((g) => g.key));
  const rows = all.filter((g) => keep.has(g.key));
  const rest = all.filter((g) => !keep.has(g.key));
  const restValves = rest.flatMap((g) => g.valves);
  const max = Math.max(1, restValves.length, ...rows.map((g) => g.valves.length));

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <CardHeader icon={Layers} color="purple" title="องค์ประกอบวาล์ว" subtitle="กดที่แถวเพื่อดูรายการ" />

      <div role="tablist" className="flex flex-wrap gap-1.5 px-4.5 pt-3.5">
        {DIMENSIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={dimension === d.id}
            onClick={() => setDimension(d.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              dimension === d.id ? "bg-primary text-primary-foreground" : "bg-surface-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-3 py-3">
        {rows.length === 0 && <p className="py-10 text-center text-xs text-muted-foreground">ไม่มีข้อมูล</p>}
        {rows.map((group) => {
          const counts = countStatus(group.valves);
          return (
            <button
              key={group.key}
              type="button"
              onClick={() => onSelect(dimension, group.key)}
              className="group relative flex w-full items-center gap-3 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-surface-muted"
            >
              <span className="w-24 shrink-0 truncate text-xs font-medium text-foreground sm:w-28">{group.label}</span>
              <StatusBar counts={counts} max={max} />
              <span className="w-9 shrink-0 text-right text-xs font-bold tabular-nums text-foreground">{group.valves.length}</span>
              <StatusTip title={group.label} counts={counts} />
            </button>
          );
        })}
        {restValves.length > 0 && (
          <div className="flex items-center gap-3 px-1.5 py-1.5">
            <span className="w-24 shrink-0 truncate text-xs text-muted-foreground sm:w-28">อื่นๆ ({rest.length})</span>
            <StatusBar counts={countStatus(restValves)} max={max} />
            <span className="w-9 shrink-0 text-right text-xs font-bold tabular-nums text-foreground">{restValves.length}</span>
          </div>
        )}
      </div>

      <StatusLegend className="justify-center px-4.5 pb-3.5" />
    </div>
  );
}
