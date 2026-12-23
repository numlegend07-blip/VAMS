"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Eye, ImageIcon, ListChecks, Pencil, RotateCcw, Trash2 } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { formatThaiDate } from "@/lib/format";
import { PM_TYPE_STYLES, PM_TYPES } from "@/lib/pm-type";
import { STATUS_BADGE, STATUS_LABEL, STATUS_NAME } from "@/lib/valve-status";
import PageBanner, { BANNER_COLORS } from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { HistoryIcon } from "@/components/ui/vams-icons";
import SearchBox from "@/components/search/search-box";
import PMRecordModal from "@/components/pm/pm-record-modal";
import { cn } from "@/lib/utils";
import { Branch, PMRecordWithValve, PMType, ValveStatus } from "@/types";

const STATUSES: ValveStatus[] = ["ใช้งาน", "ไม่ได้ใช้งาน", "ไม่ระบุ"];
const PAGE_SIZE = 20;

type Props = {
  records: PMRecordWithValve[];
  branches: Branch[];
};

type ModalState = { record: PMRecordWithValve; mode: "view" | "edit" } | null;

function recordCode(r: PMRecordWithValve) {
  return r.valve.asset_code ?? r.valve_id.slice(0, 8).toUpperCase();
}

export default function HistoryTable({ records: initialRecords, branches }: Props) {
  const router = useRouter();
  const [records, setRecords] = useState(initialRecords);
  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState("");
  const [status, setStatus] = useState<ValveStatus | "">("");
  const [type, setType] = useState<PMType | "">("");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return records.filter((r) => {
      if (branchId && r.valve.branch_id !== branchId) return false;
      if (status && r.status_after !== status) return false;
      if (type && r.pm_type !== type) return false;

      if (keyword) {
        const haystack = [r.valve.asset_code, r.valve.location, r.created_by_name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }

      return true;
    });
  }, [records, search, branchId, status, type]);

  const thisMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date()).slice(0, 7);
  const stats = [
    { value: records.length, label: "บันทึกทั้งหมด", className: BANNER_COLORS.plain },
    { value: records.filter((r) => r.performed_at.startsWith(thisMonth)).length, label: "เดือนนี้", className: BANNER_COLORS.gold },
    { value: new Set(records.map((r) => r.valve_id)).size, label: "จุดที่เคยตรวจ", className: BANNER_COLORS.green },
    { value: records.filter((r) => r.photo_before_url || r.photo_after_url).length, label: "มีรูปภาพ", className: BANNER_COLORS.violet },
  ];

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilter = Boolean(search || branchId || status || type);

  /** เปลี่ยนตัวกรองแล้วกลับไปหน้าแรกเสมอ */
  function filterBy<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setSearch("");
    setBranchId("");
    setStatus("");
    setType("");
    setPage(1);
  }

  async function handleDelete(id: string) {
    if (!confirm("ยืนยันการลบบันทึกนี้?")) return;

    setDeletingId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("pm_history").delete().eq("id", id);

      if (error) {
        alert(`ลบไม่สำเร็จ: ${error.message}`);
        return;
      }

      setRecords((prev) => prev.filter((r) => r.id !== id));
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  const actions = (record: PMRecordWithValve) => (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => setModal({ record, mode: "view" })}
        title="ดูรายละเอียด"
        aria-label="ดูรายละเอียด"
        className={actionClass}
      >
        <Eye className="h-4 w-4" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => setModal({ record, mode: "edit" })}
        title="แก้ไข"
        aria-label="แก้ไข"
        className={actionClass}
      >
        <Pencil className="h-4 w-4" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => handleDelete(record.id)}
        disabled={deletingId === record.id}
        title="ลบ"
        aria-label="ลบ"
        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-danger-subtle hover:text-danger disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        icon={HistoryIcon}
        tone="violet"
        title="ประวัติการบำรุงรักษา"
        subtitle="บันทึกการตรวจสอบและซ่อมบำรุงทั้งหมด"
        stats={stats}
      />

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-border bg-surface p-3 shadow-sm">
        <div className="w-full sm:w-72">
          <SearchBox value={search} onChange={filterBy(setSearch)} placeholder="ค้นหารหัส / จุดติดตั้ง / ผู้ตรวจ..." />
        </div>

        <select
          value={branchId}
          onChange={(e) => filterBy(setBranchId)(e.target.value)}
          aria-label="กรองตามสาขา"
          className={filterSelectClass}
        >
          <option value="">ทุกสาขา</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => filterBy(setStatus)(e.target.value as ValveStatus | "")}
          aria-label="กรองตามสถานะ"
          className={filterSelectClass}
        >
          <option value="">ทุกสถานะ</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => filterBy(setType)(e.target.value as PMType | "")}
          aria-label="กรองตามประเภทงาน"
          className={filterSelectClass}
        >
          <option value="">ทุกประเภทงาน</option>
          {PM_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {hasFilter && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.25} />
            ล้างตัวกรอง
          </button>
        )}
      </div>

      <Panel icon={ListChecks} title="รายการบันทึก" subtitle={`${filtered.length} รายการ`}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm font-medium text-foreground">ยังไม่มีรายการ</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {hasFilter ? "ลองเปลี่ยนคำค้นหาหรือตัวกรอง" : "บันทึกการซ่อมบำรุงจะแสดงที่นี่"}
            </p>
          </div>
        ) : (
          <>
            {/* จอกว้าง : ตาราง */}
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted">
                    {["จุดติดตั้ง", "วันที่", "ประเภทงาน", "ความดัน เข้า / ออก", "ผู้ตรวจ", "สถานะ", "รูป", ""].map((h) => (
                      <th key={h} className="whitespace-nowrap px-4 py-3 text-[11px] font-bold text-muted-foreground">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-surface-muted">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{r.valve.location ?? "-"}</div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-mono">{recordCode(r)}</span> · {r.valve.branch.name}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground">{formatThaiDate(r.performed_at)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <TypeBadge type={r.pm_type} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-display text-xs font-semibold text-foreground">
                        {pressureText(r)}
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground">{r.created_by_name ?? "-"}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={r.status_after} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Photos record={r} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">{actions(r)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* จอแคบ : การ์ดเรียงกัน */}
            <ul className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:hidden">
              {rows.map((r) => (
                <li key={r.id} className="flex flex-col gap-2 rounded-xl border border-border p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-foreground">{r.valve.location ?? "-"}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {recordCode(r)} · {r.valve.branch.name}
                      </div>
                    </div>
                    <StatusBadge status={r.status_after} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <TypeBadge type={r.pm_type} />
                    <span>{formatThaiDate(r.performed_at)}</span>
                    {r.created_by_name && <span>โดย {r.created_by_name}</span>}
                  </div>
                  {(r.pressure_in != null || r.pressure_out != null) && (
                    <div className="text-xs text-muted-foreground">ความดัน เข้า / ออก: {pressureText(r)}</div>
                  )}
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-2">
                    <Photos record={r} />
                    {actions(r)}
                  </div>
                </li>
              ))}
            </ul>

            {pageCount > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                <span>
                  หน้า {currentPage} / {pageCount}
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} className={pageClass}>
                    <ChevronLeft className="h-4 w-4" />
                    ก่อนหน้า
                  </button>
                  <button type="button" onClick={() => setPage(currentPage + 1)} disabled={currentPage === pageCount} className={pageClass}>
                    ถัดไป
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Panel>

      {modal && (
        <PMRecordModal
          record={modal.record}
          initialMode={modal.mode}
          onClose={() => setModal(null)}
          onSaved={(updated) => {
            setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
            setModal(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function pressureText(r: PMRecordWithValve) {
  if (r.pressure_in == null && r.pressure_out == null) return "-";
  return `${r.pressure_in ?? "-"} / ${r.pressure_out ?? "-"} bar`;
}

function TypeBadge({ type }: { type: PMType }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", PM_TYPE_STYLES[type])}>{type}</span>;
}

function StatusBadge({ status }: { status: ValveStatus | null }) {
  if (!status) return null;
  return (
    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", STATUS_BADGE[status])}>
      {STATUS_NAME[status]}
    </span>
  );
}

function Photos({ record }: { record: PMRecordWithValve }) {
  const photos = [
    { url: record.photo_before_url, label: "รูปก่อนทำ", color: "text-warning" },
    { url: record.photo_after_url, label: "รูปหลังทำ", color: "text-success" },
  ].filter((p) => p.url);

  if (photos.length === 0) return <span className="text-xs text-muted-foreground">-</span>;

  return (
    <div className="flex items-center gap-1.5">
      {photos.map((p) => (
        <a key={p.label} href={p.url!} target="_blank" rel="noopener noreferrer" title={p.label} aria-label={p.label}>
          <ImageIcon className={cn("h-4.5 w-4.5", p.color)} strokeWidth={2} />
        </a>
      ))}
    </div>
  );
}

const filterSelectClass =
  "min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle sm:flex-none";

const actionClass = "rounded-lg p-2 text-muted-foreground transition-colors hover:bg-primary-subtle hover:text-primary";

const pageClass =
  "flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 font-semibold text-foreground hover:bg-surface-muted disabled:opacity-40";
