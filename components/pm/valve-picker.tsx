"use client";

import { useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  EFFECTIVE_STATUS_COLORS,
  EFFECTIVE_STATUS_NAME,
  getEffectiveStatus,
} from "@/lib/valve-effective-status";
import { ValveWithBranch } from "@/types";

const MAX_OPTIONS = 50;

export function valveLabel(valve: ValveWithBranch) {
  return valve.location || valve.asset_code || valve.id.slice(0, 8).toUpperCase();
}

type Props = {
  valves: ValveWithBranch[];
  selected: ValveWithBranch | null;
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (valve: ValveWithBranch) => void;
};

/** ช่องค้นหาจุดติดตั้ง : พิมพ์ชื่อจุด รหัสวาล์ว หรือสาขา แล้วเลือกจากรายการ */
export default function ValvePicker({ valves, selected, query, onQueryChange, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const keyword = selected ? "" : query.trim().toLowerCase();
  const matches = keyword
    ? valves.filter((v) =>
        [v.location, v.asset_code, v.branch.name, v.brand, v.valve_type].some((text) => text?.toLowerCase().includes(keyword))
      )
    : valves;
  const options = matches.slice(0, MAX_OPTIONS);

  function choose(valve: ValveWithBranch) {
    onSelect(valve);
    setOpen(false);
  }

  function move(step: number) {
    if (options.length === 0) return;
    const next = (active + step + options.length) % options.length;
    setActive(next);
    document.getElementById(`pm-valve-option-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" && open && options[active]) {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  function handleBlur() {
    setOpen(false);
    // พิมพ์ชื่อเต็มตรงกับจุดเดียว ให้ถือว่าเลือกจุดนั้น
    if (selected) return;
    const exact = valves.filter((v) => v.location === query.trim());
    if (exact.length === 1) onSelect(exact[0]);
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" strokeWidth={2.5} />
      <input
        id="pm-valve"
        role="combobox"
        aria-expanded={open}
        aria-controls="pm-valve-options"
        aria-activedescendant={open && options[active] ? `pm-valve-option-${active}` : undefined}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          onQueryChange(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={(e) => {
          e.target.select();
          setActive(0);
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="ค้นหาชื่อจุด รหัสวาล์ว หรือสาขา"
        className={cn(
          "w-full rounded-xl border-2 bg-surface py-3 pl-10 pr-10 text-base font-semibold text-foreground outline-none placeholder:font-normal focus:ring-4 focus:ring-primary-subtle sm:text-sm",
          selected ? "border-success" : "border-border focus:border-primary"
        )}
      />
      {selected ? (
        <Check className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-success" strokeWidth={3} />
      ) : (
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      )}

      {open && (
        <div
          // กันไม่ให้ช่องค้นหาเสียโฟกัสตอนกดหรือเลื่อนรายการ
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        >
          <ul id="pm-valve-options" role="listbox" className="max-h-72 overflow-y-auto py-1">
            {options.map((valve, i) => {
              const status = getEffectiveStatus(valve);
              return (
                <li
                  key={valve.id}
                  id={`pm-valve-option-${i}`}
                  role="option"
                  aria-selected={valve.id === selected?.id}
                  onClick={() => choose(valve)}
                  onMouseEnter={() => setActive(i)}
                  className={cn("flex cursor-pointer items-center gap-3 px-3.5 py-2", i === active && "bg-primary-subtle")}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: EFFECTIVE_STATUS_COLORS[status] }}
                    title={EFFECTIVE_STATUS_NAME[status]}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{valveLabel(valve)}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {[valve.asset_code, valve.branch.name, valve.valve_type].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {valve.id === selected?.id && <Check className="h-4 w-4 shrink-0 text-success" strokeWidth={3} />}
                </li>
              );
            })}
          </ul>
          {options.length === 0 && <p className="px-3.5 py-3 text-xs text-warning">ไม่พบจุดติดตั้งนี้ในระบบ</p>}
          {matches.length > MAX_OPTIONS && (
            <p className="border-t border-border bg-surface-muted px-3.5 py-2 text-[11px] text-muted-foreground">
              แสดง {MAX_OPTIONS} จาก {matches.length} จุด พิมพ์เพื่อค้นหาให้แคบลง
            </p>
          )}
        </div>
      )}
    </div>
  );
}
