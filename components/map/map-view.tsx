"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Building2, MapPinned } from "lucide-react";

import IconTile from "@/components/ui/icon-tile";
import { MapIcon as VamsMapIcon } from "@/components/ui/vams-icons";
import SearchBox from "@/components/search/search-box";
import ValveMapClient from "@/components/map/valve-map-client";
import AddValveModal from "@/components/map/add-valve-modal";
import { countStatus, STATUS_ORDER } from "@/components/charts/status-bar";
import { cn } from "@/lib/utils";
import { EffectiveStatus, EFFECTIVE_STATUS_COLORS, EFFECTIVE_STATUS_NAME, getEffectiveStatus } from "@/lib/valve-effective-status";
import { Branch, ValveWithBranch } from "@/types";

type Props = {
  valves: ValveWithBranch[];
  branches: Branch[];
  focusValveId: string | null;
  lastInspected: Record<string, string>;
};

export default function MapView({ valves, branches, focusValveId, lastInspected }: Props) {
  const [branchId, setBranchId] = useState<string | "all">("all");
  const [status, setStatus] = useState<EffectiveStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [editMode, setEditMode] = useState(false);

  const matched = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return valves.filter(
      (v) =>
        (branchId === "all" || v.branch_id === branchId) &&
        (!keyword ||
          [v.asset_code, v.location, v.brand, v.valve_type, v.branch.name].some((text) => text?.toLowerCase().includes(keyword)))
    );
  }, [valves, branchId, search]);

  const filteredValves = useMemo(
    () => (status === "all" ? matched : matched.filter((v) => getEffectiveStatus(v) === status)),
    [matched, status]
  );

  const counts = countStatus(matched);
  const located = filteredValves.filter((v) => v.latitude != null && v.longitude != null).length;
  const chip = "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors";

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      {/* ห้ามใส่ z-index / transform ที่แบนเนอร์ ไม่งั้นหน้าต่าง "เพิ่มจุดติดตั้ง" ที่อยู่ข้างในจะถูกขังไว้ */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-r from-[#02103a] via-[#083a8f] to-[#0b78d0] p-5 text-white shadow-lg sm:px-7">
        <div className="flex items-center gap-4">
          <IconTile icon={VamsMapIcon} tone="pink" className="h-14 w-14 rounded-2xl" iconClassName="h-10 w-10" />
          <div>
            <h1 className="text-lg font-extrabold leading-tight [text-shadow:0_0_22px_rgb(56_200_255/0.65)] sm:text-2xl">แผนที่จุดติดตั้งวาล์ว</h1>
            <p className="mt-1 text-xs font-semibold text-cyan-200">
              บนแผนที่ {located} จุด
              {filteredValves.length > located && ` · ยังไม่มีพิกัด ${filteredValves.length - located} จุด`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600" strokeWidth={2.25} />
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value as string | "all")}
              aria-label="เลือกสาขา"
              className="appearance-none rounded-lg border border-white/60 bg-white py-2.5 pl-9 pr-8 text-[13px] font-semibold text-slate-800 shadow-md outline-none focus:ring-4 focus:ring-cyan-300/50"
            >
              <option value="all">แสดงข้อมูลรวม (กปภ.ข.10)</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={2.25} />
          </div>

          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            aria-pressed={editMode}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors",
              editMode ? "border-[#ffc83d] bg-[#ffc83d] text-slate-900" : "border-white/40 bg-white/15 text-white hover:bg-white/25"
            )}
          >
            <MapPinned className="h-4 w-4" strokeWidth={2.25} />
            {editMode ? "กำลังแก้ไขพิกัด" : "แก้ไขพิกัด"}
          </button>

          <AddValveModal branches={branches} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3 shadow-sm">
        <div className="w-full sm:w-80">
          <SearchBox value={search} onChange={setSearch} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatus("all")}
            aria-pressed={status === "all"}
            className={cn(chip, status === "all" ? "border-primary bg-primary-subtle text-primary" : "border-border text-muted-foreground hover:text-foreground")}
          >
            ทั้งหมด <b className="tabular-nums">{matched.length}</b>
          </button>
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(status === s ? "all" : s)}
              aria-pressed={status === s}
              className={cn(chip, status === s ? "bg-surface-muted text-foreground" : "border-border text-muted-foreground hover:text-foreground")}
              style={status === s ? { borderColor: EFFECTIVE_STATUS_COLORS[s] } : undefined}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: EFFECTIVE_STATUS_COLORS[s] }} />
              {EFFECTIVE_STATUS_NAME[s]} <b className="tabular-nums text-foreground">{counts[s]}</b>
            </button>
          ))}
        </div>
      </div>

      {editMode && (
        <div className="rounded-xl border border-primary/30 bg-primary-subtle px-4.5 py-3 text-[13px] font-medium text-primary">
          โหมดแก้ไขพิกัด: ลากหมุดบนแผนที่ไปยังตำแหน่งที่ถูกต้อง แล้วกด &ldquo;บันทึกตำแหน่งใหม่&rdquo; ในกล่องข้อมูลที่เปิดขึ้น
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lg">
        <div style={{ height: "70vh", minHeight: 480 }}>
          <ValveMapClient valves={filteredValves} editable={editMode} focusValveId={focusValveId} lastInspected={lastInspected} />
        </div>
      </div>
    </div>
  );
}
