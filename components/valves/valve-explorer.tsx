"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ListFilter, X } from "lucide-react";

import SearchBox from "@/components/search/search-box";
import ValveTable from "@/components/valves/valve-table";
import CardHeader from "@/components/ui/card-header";
import { ValveWithBranch } from "@/types";
import { EFFECTIVE_STATUS_NAME, EffectiveStatus, getEffectiveStatus } from "@/lib/valve-effective-status";

export type StatusFilter = EffectiveStatus | "attention" | "all";

export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "ทุกสถานะ" },
  { value: "attention", label: "ต้องดูแล (ชำรุด + ไม่ได้ใช้งาน)" },
  ...(["ใช้งาน", "ไม่ได้ใช้งาน", "ชำรุด"] as const).map((s) => ({ value: s, label: EFFECTIVE_STATUS_NAME[s] })),
];

const PAGE_SIZE = 20;

type Props = {
  valves: ValveWithBranch[];
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  /** ตัวกรองที่มาจากการกดกราฟ เช่น "ยี่ห้อ: ..." */
  chip: string | null;
  onClearChip: () => void;
};

/** ตารางละเอียด : ค้นหา กรอง และแบ่งหน้า ไม่ต้องเลื่อนยาว */
export default function ValveExplorer({ valves, status, onStatusChange, search, onSearchChange, page, onPageChange, chip, onClearChip }: Props) {
  const keyword = search.toLowerCase();
  const filtered = valves.filter((valve) => {
    const effective = getEffectiveStatus(valve);
    if (status === "attention" ? effective === "ใช้งาน" : status !== "all" && effective !== status) return false;

    return (
      valve.branch.name.toLowerCase().includes(keyword) ||
      valve.brand.toLowerCase().includes(keyword) ||
      valve.valve_type.toLowerCase().includes(keyword) ||
      (valve.asset_code ?? "").toLowerCase().includes(keyword)
    );
  });

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(Math.max(page, 1), pages);
  const from = (current - 1) * PAGE_SIZE;
  const shown = filtered.slice(from, from + PAGE_SIZE);
  const pageButton = "flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <CardHeader icon={ListFilter} title="รายการ Control Valve" subtitle={`พบ ${filtered.length} รายการ`} />

      <div className="flex flex-wrap items-center gap-2.5 px-4.5 pt-4">
        <div className="relative">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
            aria-label="กรองสถานะ"
            className="appearance-none rounded-lg border border-border bg-surface-muted py-2.5 pl-3.5 pr-8 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2.25} />
        </div>

        <div className="min-w-48 flex-1 sm:max-w-80">
          <SearchBox value={search} onChange={onSearchChange} />
        </div>

        {chip && (
          <button type="button" onClick={onClearChip} className="flex items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1.5 text-xs font-semibold text-primary">
            {chip}
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="p-4.5">
        <ValveTable valves={shown} />

        {filtered.length > PAGE_SIZE && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              แสดง {from + 1}–{from + shown.length} จาก {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onPageChange(current - 1)} disabled={current === 1} className={pageButton}>
                <ChevronLeft className="h-3.5 w-3.5" />
                ก่อนหน้า
              </button>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                หน้า {current}/{pages}
              </span>
              <button type="button" onClick={() => onPageChange(current + 1)} disabled={current === pages} className={pageButton}>
                ถัดไป
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
