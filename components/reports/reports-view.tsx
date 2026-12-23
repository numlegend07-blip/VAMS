"use client";

import { useMemo, useState } from "react";
import { Building2, Download, Loader2, Printer } from "lucide-react";

import PageBanner, { bannerButton, bannerButtonPrimary, BANNER_COLORS } from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { ReportIcon } from "@/components/ui/vams-icons";
import PrintReport from "@/components/reports/print-report";
import { StatusBar, StatusLegend } from "@/components/charts/status-bar";

import { Branch, ValveWithBranch } from "@/types";
import { EffectiveStatus, getEffectiveStatus } from "@/lib/valve-effective-status";

type Props = {
  valves: ValveWithBranch[];
  branches: Branch[];
};

type BranchSummary = {
  branch: Branch;
  total: number;
  ใช้งาน: number;
  ไม่ได้ใช้งาน: number;
  ชำรุด: number;
};

const STATUS_COLUMNS: { key: EffectiveStatus; label: string }[] = [
  { key: "ใช้งาน", label: "ใช้งานปกติ" },
  { key: "ไม่ได้ใช้งาน", label: "ไม่ได้ใช้งาน" },
  { key: "ชำรุด", label: "ชำรุด" },
];

const today = () =>
  new Date().toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Bangkok" });

export default function ReportsView({ valves, branches }: Props) {
  const [exporting, setExporting] = useState(false);
  const generatedAt = useMemo(() => today(), []);

  const summaries: BranchSummary[] = useMemo(() => {
    return branches
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((branch) => {
        const branchValves = valves.filter((v) => v.branch_id === branch.id);
        return {
          branch,
          total: branchValves.length,
          ใช้งาน: branchValves.filter((v) => getEffectiveStatus(v) === "ใช้งาน").length,
          ไม่ได้ใช้งาน: branchValves.filter((v) => getEffectiveStatus(v) === "ไม่ได้ใช้งาน").length,
          ชำรุด: branchValves.filter((v) => getEffectiveStatus(v) === "ชำรุด").length,
        };
      });
  }, [valves, branches]);

  const grandTotal = useMemo(
    () => ({
      total: valves.length,
      ใช้งาน: valves.filter((v) => getEffectiveStatus(v) === "ใช้งาน").length,
      ไม่ได้ใช้งาน: valves.filter((v) => getEffectiveStatus(v) === "ไม่ได้ใช้งาน").length,
      ชำรุด: valves.filter((v) => getEffectiveStatus(v) === "ชำรุด").length,
    }),
    [valves]
  );

  async function handleExportExcel() {
    setExporting(true);
    try {
      const XLSX = await import("xlsx");

      const header = ["ลำดับ", "สาขา", "จำนวนวาล์วทั้งหมด", "ใช้งานปกติ", "ไม่ได้ใช้งาน", "ชำรุด"];

      const rows = summaries.map((s, i) => [i + 1, s.branch.name, s.total, s.ใช้งาน, s.ไม่ได้ใช้งาน, s.ชำรุด]);

      const totalRow = ["", "รวมทั้งหมด", grandTotal.total, grandTotal.ใช้งาน, grandTotal.ไม่ได้ใช้งาน, grandTotal.ชำรุด];

      const ws = XLSX.utils.aoa_to_sheet([
        [`รายงานสรุปสถานะวาล์วรายสาขา — การประปาส่วนภูมิภาค เขต 10`],
        [`ข้อมูล ณ วันที่ ${generatedAt}`],
        [],
        header,
        ...rows,
        totalRow,
      ]);

      ws["!cols"] = [{ wch: 6 }, { wch: 24 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 10 }];
      ws["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: header.length - 1 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: header.length - 1 } },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "สรุปรายสาขา");
      XLSX.writeFile(wb, `รายงานสถานะวาล์วรายสาขา_${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date())}.xlsx`);
    } finally {
      setExporting(false);
    }
  }

  const maxTotal = Math.max(0, ...summaries.map((s) => s.total));
  const headClass = "px-3 py-3 text-[11px] font-bold text-muted-foreground";

  return (
    <>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 print:hidden">
        <PageBanner
          icon={ReportIcon}
          tone="emerald"
          title="รายงานสรุปสถานะวาล์วรายสาขา"
          subtitle={`เขต 10 · ข้อมูล ณ วันที่ ${generatedAt}`}
          stats={[
            { value: grandTotal.total, label: "วาล์วทั้งหมด", className: BANNER_COLORS.plain },
            { value: grandTotal.ใช้งาน, label: "ใช้งานปกติ", className: BANNER_COLORS.green },
            { value: grandTotal.ไม่ได้ใช้งาน, label: "ไม่ได้ใช้งาน", className: BANNER_COLORS.violet },
            { value: grandTotal.ชำรุด, label: "ชำรุด", className: BANNER_COLORS.red },
          ]}
        >
          <button type="button" onClick={handleExportExcel} disabled={exporting} className={bannerButton}>
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={2.25} />}
            ส่งออก Excel
          </button>
          <button type="button" onClick={() => window.print()} className={bannerButtonPrimary}>
            <Printer className="h-4 w-4" strokeWidth={2.25} />
            พิมพ์ / บันทึกเป็น PDF
          </button>
        </PageBanner>

        <Panel
          icon={Building2}
          title="สรุปรายสาขา"
          subtitle={`${summaries.length} สาขา`}
          action={<StatusLegend className="hidden lg:flex" />}
        >
          {/* จอมือถือ : การ์ดรายสาขา */}
          <ul className="divide-y divide-border sm:hidden">
            {summaries.map((s) => (
              <li key={s.branch.id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">{s.branch.name}</span>
                  <span className="text-xs text-muted-foreground">
                    <b className="font-display text-base text-foreground">{s.total}</b> ตัว
                  </span>
                </div>
                <div className="mt-2 flex">
                  <StatusBar counts={s} max={maxTotal} />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
                  {STATUS_COLUMNS.map((c) => (
                    <span key={c.key}>
                      {c.label} <b className="text-foreground">{s[c.key]}</b>
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted">
                  <th className={`${headClass} text-left`}>ลำดับ</th>
                  <th className={`${headClass} text-left`}>สาขา</th>
                  <th className={`${headClass} w-1/4 text-left max-lg:hidden`}>สัดส่วนสถานะ</th>
                  <th className={`${headClass} text-right`}>ทั้งหมด</th>
                  {STATUS_COLUMNS.map((c) => (
                    <th key={c.key} className={`${headClass} text-right`}>
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {summaries.map((s, i) => (
                  <tr key={s.branch.id} className="hover:bg-surface-muted">
                    <td className="px-3 py-2.5 text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2.5 font-semibold text-foreground">{s.branch.name}</td>
                    <td className="px-3 py-2.5 max-lg:hidden">
                      <span className="flex">
                        <StatusBar counts={s} max={maxTotal} />
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-foreground">{s.total}</td>
                    {STATUS_COLUMNS.map((c) => (
                      <td key={c.key} className="whitespace-nowrap px-3 py-2.5 text-right text-foreground">
                        {s[c.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border bg-primary-subtle font-extrabold text-foreground">
                  <td className="px-3 py-3" />
                  <td className="px-3 py-3">รวมทั้งหมด</td>
                  <td className="px-3 py-3 max-lg:hidden" />
                  <td className="px-3 py-3 text-right">{grandTotal.total}</td>
                  {STATUS_COLUMNS.map((c) => (
                    <td key={c.key} className="whitespace-nowrap px-3 py-3 text-right">
                      {grandTotal[c.key]}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>

          {/* จอมือถือ : ยอดรวม */}
          <div className="flex flex-wrap justify-between gap-2 border-t-2 border-border bg-primary-subtle px-4 py-3 text-xs font-bold text-foreground sm:hidden">
            <span>รวมทั้งหมด {grandTotal.total} ตัว</span>
            {STATUS_COLUMNS.map((c) => (
              <span key={c.key}>
                {c.label} {grandTotal[c.key]}
              </span>
            ))}
          </div>
        </Panel>
      </div>

      <PrintReport
        rows={summaries.map((s) => ({ ...s, id: s.branch.id, name: s.branch.name }))}
        totals={grandTotal}
        generatedAt={generatedAt}
      />
    </>
  );
}
