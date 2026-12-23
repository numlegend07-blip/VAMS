"use client";

import { useState } from "react";
import { ListChecks, TrendingUp } from "lucide-react";

import PageBanner, { BANNER_COLORS } from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { BranchIcon } from "@/components/ui/vams-icons";
import { formatThaiDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type ActivityRow = {
  id: string;
  name: string;
  total: number;
  editedCount: number;
  lastUpdatedAt: string | null;
};

type Filter = "all" | "pending" | "done";

export default function ActivityView({ rows }: { rows: ActivityRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const done = rows.filter((r) => r.editedCount > 0).length;
  const pending = rows.length - done;
  const percent = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;
  const shown = rows.filter((r) => filter === "all" || (filter === "done") === r.editedCount > 0);

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "ทั้งหมด", count: rows.length },
    { id: "pending", label: "ยังไม่อัปเดต", count: pending },
    { id: "done", label: "อัปเดตแล้ว", count: done },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <PageBanner
        icon={BranchIcon}
        tone="cyan"
        title="ติดตามการอัปเดตข้อมูลรายสาขา"
        subtitle="เช็กว่าสาขาไหนเข้ามาเพิ่มหรือแก้ไขข้อมูลวาล์วแล้วบ้าง"
        stats={[
          { value: rows.length, label: "สาขาทั้งหมด", className: BANNER_COLORS.plain },
          { value: done, label: "อัปเดตแล้ว", className: BANNER_COLORS.green },
          { value: pending, label: "ยังไม่อัปเดต", className: BANNER_COLORS.gold },
        ]}
      />

      <Panel icon={TrendingUp} color="success" title="ความคืบหน้าทั้งเขต" subtitle={`${done} จาก ${rows.length} สาขา`}>
        <div className="flex items-center gap-4 p-4.5">
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-linear-to-r from-[#34d399] to-[#047857] transition-[width] duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="font-display text-2xl font-extrabold text-success">{percent}%</span>
        </div>
      </Panel>

      <Panel icon={ListChecks} title="สถานะรายสาขา" subtitle="เรียงสาขาที่ยังไม่อัปเดตไว้บนสุด">
        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === f.id
                  ? "border-primary bg-primary-subtle text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label} <b className="tabular-nums">{f.count}</b>
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">ไม่มีสาขาในกลุ่มนี้</p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((r) => {
              const updated = r.editedCount > 0;
              const share = r.total > 0 ? Math.round((r.editedCount / r.total) * 100) : 0;
              return (
                <li
                  key={r.id}
                  className={cn("rounded-xl border p-3.5", updated ? "border-border" : "border-warning/50 bg-warning-subtle/40")}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-bold text-foreground">{r.name}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        updated ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning"
                      )}
                    >
                      {updated ? "อัปเดตแล้ว" : "ยังไม่อัปเดต"}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface-muted">
                    <div className="h-full rounded-full bg-success" style={{ width: `${share}%` }} />
                  </div>
                  <div className="mt-2 flex justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      แก้ไขแล้ว <b className="text-foreground">{r.editedCount}</b> / {r.total} จุด
                    </span>
                    <span>ล่าสุด {r.lastUpdatedAt ? formatThaiDate(r.lastUpdatedAt) : "-"}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
