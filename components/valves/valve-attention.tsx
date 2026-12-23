import Link from "next/link";
import { ChevronRight, CircleCheck, TriangleAlert } from "lucide-react";

import CardHeader from "@/components/ui/card-header";
import { cn } from "@/lib/utils";
import { EFFECTIVE_STATUS_BADGE, EFFECTIVE_STATUS_NAME, getEffectiveStatus } from "@/lib/valve-effective-status";
import { ValveWithBranch } from "@/types";

const MAX_ROWS = 6;

type Props = {
  valves: ValveWithBranch[];
  onShowAll: () => void;
};

/** แทนรายการยาวทั้งหมด : โชว์เฉพาะตัวที่มีปัญหา ชำรุดขึ้นก่อน */
export default function ValveAttention({ valves, onShowAll }: Props) {
  const problems = valves
    .filter((v) => getEffectiveStatus(v) !== "ใช้งาน")
    .sort((a, b) => Number(getEffectiveStatus(b) === "ชำรุด") - Number(getEffectiveStatus(a) === "ชำรุด"));

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <CardHeader
        icon={TriangleAlert}
        color="danger"
        title="วาล์วที่ต้องดูแล"
        subtitle={`ชำรุดหรือไม่ได้ใช้งาน ${problems.length} ตัว`}
        action={
          problems.length > 0 && (
            <button type="button" onClick={onShowAll} className="shrink-0 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
              ดูทั้งหมด
            </button>
          )
        }
      />

      {problems.length === 0 ? (
        <p className="flex items-center justify-center gap-2 py-8 text-sm font-medium text-success">
          <CircleCheck className="h-5 w-5" />
          ไม่มีวาล์วที่ต้องดูแล
        </p>
      ) : (
        <ul className="grid gap-2 p-3 md:grid-cols-2">
          {problems.slice(0, MAX_ROWS).map((v) => {
            const status = getEffectiveStatus(v);
            return (
              <li key={v.id} className="min-w-0">
                <Link href={`/valves/${v.id}`} className="group flex items-center gap-3 rounded-lg border border-border px-3 py-2 transition-colors hover:border-primary hover:bg-surface-muted">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-foreground">{v.asset_code || v.id.slice(0, 8).toUpperCase()}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {v.branch.name} · {v.location || v.brand}
                    </span>
                  </span>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", EFFECTIVE_STATUS_BADGE[status])}>{EFFECTIVE_STATUS_NAME[status]}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
