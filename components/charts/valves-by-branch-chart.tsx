"use client";

import { useState } from "react";
import { BarChart3, TriangleAlert, X } from "lucide-react";

import CardHeader from "@/components/ui/card-header";
import { countStatus, StatusBar, StatusLegend, StatusTip } from "@/components/charts/status-bar";
import { cn } from "@/lib/utils";
import { Branch, ValveWithBranch } from "@/types";

/** จอแคบเรียงคอลัมน์เดียว : ย่อไว้ก่อน ไม่ให้ต้องเลื่อนยาว */
const MOBILE_ROWS = 8;

type Sort = "total" | "attention" | "branch";

type Props = {
  valves: ValveWithBranch[];
  branches: Branch[];
  selected: string | "all";
  onSelectBranch: (branchId: string | "all") => void;
};

export default function ValvesByBranchChart({ valves, branches, selected, onSelectBranch }: Props) {
  const [sort, setSort] = useState<Sort>("total");
  const [expanded, setExpanded] = useState(false);

  const rows = branches.map((branch) => {
    const list = valves.filter((v) => v.branch_id === branch.id);
    const counts = countStatus(list);
    return { id: branch.id, name: branch.name, counts, total: list.length, attention: counts["ไม่ได้ใช้งาน"] + counts["ชำรุด"] };
  });
  if (sort !== "branch") rows.sort((a, b) => b[sort] - a[sort] || b.total - a.total);
  const max = Math.max(1, ...rows.map((r) => r.total));
  const selectedName = rows.find((r) => r.id === selected)?.name;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <CardHeader
        icon={BarChart3}
        title={`รายสาขา (${branches.length})`}
        subtitle="กดที่สาขาเพื่อดูแดชบอร์ดของสาขานั้น"
        action={
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="เรียงสาขา"
            className="rounded-lg border border-border bg-surface-muted px-2.5 py-2 text-xs font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          >
            <option value="total">วาล์วมากสุด</option>
            <option value="attention">ต้องดูแลมากสุด</option>
            <option value="branch">ตามลำดับสาขา</option>
          </select>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-4.5 pt-3.5">
        <StatusLegend />
        {selectedName && (
          <button type="button" onClick={() => onSelectBranch("all")} className="flex items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary">
            กำลังดู {selectedName}
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="gap-x-8 px-3 py-3 md:columns-2">
        {rows.map((row, i) => (
          <button
            key={row.id}
            type="button"
            onClick={() => onSelectBranch(row.id === selected ? "all" : row.id)}
            aria-pressed={row.id === selected}
            className={cn(
              "group relative flex w-full break-inside-avoid items-center gap-3 rounded-lg px-1.5 py-2 text-left transition-colors hover:bg-surface-muted",
              row.id === selected && "bg-primary-subtle",
              !expanded && i >= MOBILE_ROWS && row.id !== selected && "max-md:hidden"
            )}
          >
            <span className="w-24 shrink-0 truncate text-xs font-medium text-foreground sm:w-32">{row.name}</span>
            <StatusBar counts={row.counts} max={max} />
            <span className="w-8 shrink-0 text-right text-xs font-bold tabular-nums text-foreground">{row.total}</span>
            <span className={cn("flex w-10 shrink-0 items-center justify-end gap-1 text-[11px] font-bold tabular-nums", row.counts["ชำรุด"] ? "text-danger" : "invisible")} title="จำนวนที่ชำรุด">
              <TriangleAlert className="h-3 w-3" />
              {row.counts["ชำรุด"]}
            </span>
            <StatusTip title={row.name} counts={row.counts} />
          </button>
        ))}
      </div>

      {rows.length > MOBILE_ROWS && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className="w-full border-t border-border py-3 text-xs font-semibold text-primary md:hidden">
          {expanded ? "ย่อรายการ" : `ดูครบทุกสาขา (${rows.length})`}
        </button>
      )}
    </div>
  );
}
