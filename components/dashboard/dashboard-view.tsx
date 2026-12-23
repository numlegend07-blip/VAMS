"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, Table2 } from "lucide-react";

import DashboardTitleBar from "@/components/dashboard/dashboard-title-bar";
import DashboardCards from "@/components/dashboard/dashboard-cards";
import TelegramJoin from "@/components/dashboard/telegram-join";
import ValveStatusChart from "@/components/charts/valve-status-chart";
import ValveCompositionChart from "@/components/charts/valve-composition-chart";
import ValvesByBranchChart from "@/components/charts/valves-by-branch-chart";
import ValveAttention from "@/components/valves/valve-attention";
import ValveExplorer, { STATUS_FILTERS, StatusFilter } from "@/components/valves/valve-explorer";

import { cn } from "@/lib/utils";
import { Dimension, DIMENSIONS, groupKey, groupLabel } from "@/lib/valve-groups";
import { Branch, ValveWithBranch } from "@/types";

type Props = {
  valves: ValveWithBranch[];
  branches: Branch[];
  telegramJoin?: { label: string; link: string } | null;
};

export default function DashboardView({ valves, branches, telegramJoin }: Props) {
  // มุมมองและตัวกรองเก็บไว้ใน URL : กดเข้าไปดูวาล์วแล้วกดย้อนกลับ จะยังอยู่ที่เดิม
  const params = useSearchParams();
  const view = params.get("view") === "list" ? "list" : "overview";
  const branchId = branches.some((b) => b.id === params.get("branch")) ? params.get("branch")! : "all";
  const status = STATUS_FILTERS.find((s) => s.value === params.get("status"))?.value ?? "all";
  const dimension = DIMENSIONS.find((d) => d.id === params.get("by"))?.id;
  const key = params.get("key");
  const page = Number(params.get("page")) || 1;
  // คำค้นเก็บใน state ด้วย ไม่งั้นเคอร์เซอร์ในช่องพิมพ์จะกระโดด
  const [search, setSearch] = useState(() => params.get("q") ?? "");
  const tabsRef = useRef<HTMLDivElement>(null);

  function update(patch: Record<string, string | null>) {
    const next = new URLSearchParams(window.location.search);
    for (const [name, value] of Object.entries({ page: null, ...patch })) {
      if (value === null || value === "" || value === "all" || value === "overview") next.delete(name);
      else next.set(name, value);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  /** เปิดตารางละเอียดด้วยตัวกรองชุดใหม่ (ล้างของเดิม เพื่อให้จำนวนตรงกับที่กด) */
  function drill(filter: { status?: StatusFilter; dimension?: Dimension; key?: string }) {
    setSearch("");
    update({ view: "list", status: filter.status ?? null, by: filter.dimension ?? null, key: filter.key ?? null, q: null });
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const branchValves = branchId === "all" ? valves : valves.filter((v) => v.branch_id === branchId);
  const drilled = dimension && key ? branchValves.filter((v) => groupKey(v, dimension) === key) : branchValves;
  const chip = dimension && key ? `${DIMENSIONS.find((d) => d.id === dimension)!.label}: ${groupLabel(dimension, key, drilled[0])}` : null;

  const tabs = [
    { id: "overview", label: "ภาพรวม", icon: LayoutGrid },
    { id: "list", label: `ตารางละเอียด (${branchValves.length})`, icon: Table2 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <DashboardTitleBar
        branches={branches}
        value={branchId}
        onChange={(branch) => update({ branch })}
        action={telegramJoin && <TelegramJoin label={telegramJoin.label} link={telegramJoin.link} />}
      />

      <DashboardCards
        valves={branchValves}
        selected={view === "list" && !chip ? status : null}
        onSelect={(next) => drill({ status: next })}
      />

      <div ref={tabsRef} role="tablist" className="flex w-fit max-w-full scroll-mt-20 gap-1 rounded-xl border border-border bg-surface p-1 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={view === tab.id}
            onClick={() => update({ view: tab.id })}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors",
              view === tab.id ? "bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] text-white shadow" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="h-4 w-4" strokeWidth={2.25} />
            {tab.label}
          </button>
        ))}
      </div>

      {view === "overview" ? (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <ValveStatusChart valves={branchValves} onSelectStatus={(next) => drill({ status: next })} />
            </div>
            <div className="lg:col-span-3">
              <ValveCompositionChart valves={branchValves} onSelect={(by, value) => drill({ dimension: by, key: value })} />
            </div>
          </div>

          <ValvesByBranchChart valves={valves} branches={branches} selected={branchId} onSelectBranch={(branch) => update({ branch })} />

          <ValveAttention valves={branchValves} onShowAll={() => drill({ status: "attention" })} />
        </>
      ) : (
        <ValveExplorer
          valves={drilled}
          status={status}
          onStatusChange={(next) => update({ status: next })}
          search={search}
          onSearchChange={(q) => {
            setSearch(q);
            update({ q });
          }}
          page={page}
          onPageChange={(next) => update({ page: String(next) })}
          chip={chip}
          onClearChip={() => update({ by: null, key: null })}
        />
      )}
    </div>
  );
}
