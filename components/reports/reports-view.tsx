"use client";

import { useMemo, useState } from "react";
import { Building2, Download, Loader2, Printer } from "lucide-react";

import PageBanner, { bannerButton, bannerButtonPrimary, BANNER_COLORS } from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { ReportIcon } from "@/components/ui/vams-icons";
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

function pct(n: number, total: number) {
  return total > 0 ? Math.round((n / total) * 100) : 0;
}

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

      const header = ["ลำดับ", "สาขา", "จำนวนวาล์วทั้งหมด", "ใช้งานปกติ", "%", "ไม่ได้ใช้งาน", "%", "ชำรุด", "%"];

      const rows = summaries.map((s, i) => [
        i + 1,
        s.branch.name,
        s.total,
        s.ใช้งาน,
        pct(s.ใช้งาน, s.total),
        s.ไม่ได้ใช้งาน,
        pct(s.ไม่ได้ใช้งาน, s.total),
        s.ชำรุด,
        pct(s.ชำรุด, s.total),
      ]);

      const totalRow = [
        "",
        "รวมทั้งหมด",
        grandTotal.total,
        grandTotal.ใช้งาน,
        pct(grandTotal.ใช้งาน, grandTotal.total),
        grandTotal.ไม่ได้ใช้งาน,
        pct(grandTotal.ไม่ได้ใช้งาน, grandTotal.total),
        grandTotal.ชำรุด,
        pct(grandTotal.ชำรุด, grandTotal.total),
      ];

      const ws = XLSX.utils.aoa_to_sheet([
        [`รายงานสรุปสถานะวาล์วรายสาขา — การประปาส่วนภูมิภาค เขต 10`],
        [`ข้อมูล ณ วันที่ ${generatedAt}`],
        [],
        header,
        ...rows,
        totalRow,
      ]);

      ws["!cols"] = [
        { wch: 6 },
        { wch: 24 },
        { wch: 16 },
        { wch: 12 },
        { wch: 6 },
        { wch: 12 },
        { wch: 6 },
        { wch: 10 },
        { wch: 6 },
      ];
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
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <PageBanner
        icon={ReportIcon}
        tone="emerald"
        title="รายงานสรุปสถานะวาล์วรายสาขา"
        subtitle={`เขต 10 · ข้อมูล ณ วันที่ ${generatedAt}`}
        className="print:hidden"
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

      <div className="hidden text-center print:block">
        <h1 className="text-lg font-extrabold text-foreground">รายงานสรุปสถานะวาล์วรายสาขา</h1>
        <p className="text-sm text-muted-foreground">การประปาส่วนภูมิภาค เขต 10</p>
        <p className="mt-1 text-xs text-muted-foreground">ข้อมูล ณ วันที่ {generatedAt}</p>
      </div>

      <Panel
        icon={Building2}
        title="สรุปรายสาขา"
        subtitle={`${summaries.length} สาขา`}
        action={<StatusLegend className="hidden lg:flex" />}
        className="print:rounded-none print:border-0 print:shadow-none print:[&>div:first-child]:hidden"
      >
        {/* จอมือถือ : การ์ดรายสาขา (ตอนพิมพ์ใช้ตาราง) */}
        <ul className="divide-y divide-border sm:hidden print:hidden">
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

        <div className="hidden overflow-x-auto sm:block print:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted print:bg-transparent">
                <th className={`${headClass} text-left`}>ลำดับ</th>
                <th className={`${headClass} text-left`}>สาขา</th>
                <th className={`${headClass} w-1/4 text-left max-lg:hidden print:hidden`}>สัดส่วนสถานะ</th>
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
                  <td className="px-3 py-2.5 text-muted-foreground print:py-1.5">{i + 1}</td>
                  <td className="px-3 py-2.5 font-semibold text-foreground print:py-1.5">{s.branch.name}</td>
                  <td className="px-3 py-2.5 max-lg:hidden print:hidden">
                    <span className="flex">
                      <StatusBar counts={s} max={maxTotal} />
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-foreground print:py-1.5">{s.total}</td>
                  {STATUS_COLUMNS.map((c) => (
                    <td key={c.key} className="whitespace-nowrap px-3 py-2.5 text-right text-foreground print:py-1.5">
                      {s[c.key]}{" "}
                      <span className="text-[10.5px] text-muted-foreground">({pct(s[c.key], s.total)}%)</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-primary-subtle font-extrabold text-foreground print:bg-transparent">
                <td className="px-3 py-3" />
                <td className="px-3 py-3">รวมทั้งหมด</td>
                <td className="px-3 py-3 max-lg:hidden print:hidden" />
                <td className="px-3 py-3 text-right">{grandTotal.total}</td>
                {STATUS_COLUMNS.map((c) => (
                  <td key={c.key} className="whitespace-nowrap px-3 py-3 text-right">
                    {grandTotal[c.key]}{" "}
                    <span className="text-[10.5px] font-medium text-muted-foreground">
                      ({pct(grandTotal[c.key], grandTotal.total)}%)
                    </span>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        {/* จอมือถือ : ยอดรวม */}
        <div className="flex flex-wrap justify-between gap-2 border-t-2 border-border bg-primary-subtle px-4 py-3 text-xs font-bold text-foreground sm:hidden print:hidden">
          <span>รวมทั้งหมด {grandTotal.total} ตัว</span>
          {STATUS_COLUMNS.map((c) => (
            <span key={c.key}>
              {c.label} {grandTotal[c.key]} ({pct(grandTotal[c.key], grandTotal.total)}%)
            </span>
          ))}
        </div>
      </Panel>
    </div>
  );
}
