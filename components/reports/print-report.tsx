import { STATUS_ORDER, StatusCounts } from "@/components/charts/status-bar";
import { EFFECTIVE_STATUS_COLORS, EFFECTIVE_STATUS_NAME, EffectiveStatus } from "@/lib/valve-effective-status";

export type ReportRow = StatusCounts & { id: string; name: string; total: number };

type Props = {
  rows: ReportRow[];
  totals: StatusCounts & { total: number };
  generatedAt: string;
};

// เอกสารสำหรับพิมพ์ / บันทึกเป็น PDF (A4 แนวตั้ง) ใช้สีตายตัว เพื่อให้ออกมาเหมือนกันแม้เปิดโหมดมืดอยู่
const NAVY = "#0b2a6f";
const LINE = "#cbd5e1";

const TINT: Record<EffectiveStatus, string> = {
  ใช้งาน: "#ecfdf5",
  ไม่ได้ใช้งาน: "#f5f3ff",
  ชำรุด: "#fef2f2",
};

const INK: Record<EffectiveStatus, string> = {
  ใช้งาน: "#047857",
  ไม่ได้ใช้งาน: "#6d28d9",
  ชำรุด: "#b91c1c",
};

export default function PrintReport({ rows, totals, generatedAt }: Props) {
  const maxTotal = Math.max(1, ...rows.map((r) => r.total));
  const cards = [
    { label: "วาล์วทั้งหมด", value: totals.total, color: "#1d4ed8", ink: NAVY, bg: "#eff6ff" },
    ...STATUS_ORDER.map((s) => ({
      label: EFFECTIVE_STATUS_NAME[s],
      value: totals[s],
      color: EFFECTIVE_STATUS_COLORS[s],
      ink: INK[s],
      bg: TINT[s],
    })),
  ];

  return (
    <div className="print-report hidden text-[#0f172a] print:block">
      <style>{"@page { size: A4 portrait; margin: 11mm; }"}</style>

      <header
        className="flex items-center gap-4 rounded-t-xl px-5 py-3.5 text-white"
        style={{ background: `linear-gradient(120deg, #02103a, ${NAVY} 55%, #0a5fae)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/pwa-logo.jpg" alt="VAMS" className="h-16 w-16 shrink-0 rounded-full bg-white" />
        <div className="min-w-0 flex-1">
          <h1 className="text-[19px] font-extrabold leading-tight">รายงานสรุปสถานะวาล์วรายสาขา</h1>
          <p className="mt-1 text-[12px]" style={{ color: "#bae6fd" }}>
            การประปาส่วนภูมิภาค เขต 10 · ระบบบริหารจัดการ Control Valve
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[10px]" style={{ color: "#bae6fd" }}>
            ข้อมูล ณ วันที่
          </div>
          <div className="text-[13px] font-bold">{generatedAt}</div>
        </div>
      </header>
      <div className="h-1" style={{ background: "#ffc83d" }} />

      <div className="mt-3 grid grid-cols-4 gap-2.5">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-lg border px-3 py-2"
            style={{ borderColor: LINE, borderTop: `4px solid ${c.color}`, background: c.bg }}
          >
            <div className="text-[11px] font-bold" style={{ color: c.ink }}>
              {c.label}
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-display text-[26px] font-extrabold leading-none" style={{ color: c.ink }}>
                {c.value}
              </span>
              <span className="text-[10px]" style={{ color: "#64748b" }}>
                ตัว
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ยอดรวมอยู่ใน tbody : ถ้าใช้ tfoot เบราว์เซอร์จะพิมพ์ซ้ำทุกหน้า */}
      <table className="mt-3 w-full border-collapse text-[11.5px]" style={{ border: `1px solid ${LINE}` }}>
        <thead>
          <tr className="text-white">
            <th className="w-10 px-2 py-1.5 text-center" style={{ background: NAVY }}>
              ลำดับ
            </th>
            <th className="w-36 px-2 py-1.5 text-left" style={{ background: NAVY }}>
              สาขา
            </th>
            <th className="px-2 py-1.5 text-left" style={{ background: NAVY }}>
              สัดส่วนสถานะ
            </th>
            <th className="w-16 px-2 py-1.5 text-center" style={{ background: NAVY }}>
              ทั้งหมด
            </th>
            {STATUS_ORDER.map((s) => (
              <th key={s} className="w-21 whitespace-nowrap px-1 py-1.5 text-center" style={{ background: INK[s] }}>
                {EFFECTIVE_STATUS_NAME[s]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.id}
              className="break-inside-avoid"
              style={{ background: i % 2 ? "#f1f5f9" : "#ffffff", borderBottom: `1px solid ${LINE}` }}
            >
              <td className="px-2 py-1 text-center" style={{ color: "#64748b" }}>
                {i + 1}
              </td>
              <td className="px-2 py-1 font-bold">{r.name}</td>
              <td className="px-2 py-1">
                <span className="flex h-2.5 gap-px" style={{ width: `${(r.total / maxTotal) * 100}%` }}>
                  {STATUS_ORDER.filter((s) => r[s] > 0).map((s) => (
                    <span key={s} className="h-full basis-0" style={{ flexGrow: r[s], background: EFFECTIVE_STATUS_COLORS[s] }} />
                  ))}
                </span>
              </td>
              <td className="px-2 py-1 text-center text-[12.5px] font-extrabold" style={{ borderLeft: `1px solid ${LINE}` }}>
                {r.total}
              </td>
              {STATUS_ORDER.map((s) => {
                // เน้นช่องที่ต้องติดตาม (ไม่ได้ใช้งาน / ชำรุด) ให้เห็นทันที
                const flagged = s !== "ใช้งาน" && r[s] > 0;
                return (
                  <td
                    key={s}
                    className={`px-2 py-1 text-center text-[12.5px] ${flagged ? "font-extrabold" : "font-medium"}`}
                    style={{
                      borderLeft: `1px solid ${LINE}`,
                      background: flagged ? TINT[s] : undefined,
                      color: flagged ? INK[s] : r[s] === 0 ? "#94a3b8" : "#0f172a",
                    }}
                  >
                    {r[s]}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="break-inside-avoid text-[13px] font-extrabold" style={{ background: "#dbeafe", borderTop: `2px solid ${NAVY}` }}>
            <td className="px-2 py-1.5" colSpan={3} style={{ color: NAVY }}>
              รวมทั้งหมด {rows.length} สาขา
            </td>
            <td className="px-2 py-1.5 text-center" style={{ borderLeft: `1px solid ${LINE}`, color: NAVY }}>
              {totals.total}
            </td>
            {STATUS_ORDER.map((s) => (
              <td key={s} className="px-2 py-1.5 text-center" style={{ borderLeft: `1px solid ${LINE}`, color: INK[s] }}>
                {totals[s]}
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <p className="mt-2 text-right text-[10px]" style={{ color: "#64748b" }}>
        จัดทำจากระบบ VAMS (Valve Alert &amp; Maintenance System) · หน่วยนับ : ตัว
      </p>
    </div>
  );
}
