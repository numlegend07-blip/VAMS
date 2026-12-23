"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gauge,
  ImagePlus,
  Loader2,
  MapPin,
  Replace,
  RotateCcw,
  Save,
  Siren,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { formatThaiDate } from "@/lib/format";
import { PM_TYPES } from "@/lib/pm-type";
import {
  EFFECTIVE_STATUS_BADGE,
  EFFECTIVE_STATUS_COLORS,
  EFFECTIVE_STATUS_NAME,
  EffectiveStatus,
  getEffectiveStatus,
} from "@/lib/valve-effective-status";
import CardHeader from "@/components/ui/card-header";
import IconTile from "@/components/ui/icon-tile";
import { PmIcon } from "@/components/ui/vams-icons";
import ValvePicker, { valveLabel } from "@/components/pm/valve-picker";
import { Branch, Profile, PMRecordWithValve, PMType, ValveStatus, ValveWithBranch } from "@/types";
import { DueValve, PMStats } from "@/lib/data/pm-history";

const STATUSES: EffectiveStatus[] = ["ใช้งาน", "ไม่ได้ใช้งาน", "ชำรุด"];

const PM_TYPE_ICONS: Record<PMType, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  ตรวจสอบประจำปี: CalendarCheck,
  ซ่อมบำรุงตามกำหนด: Wrench,
  ซ่อมฉุกเฉิน: Siren,
  เปลี่ยนชิ้นส่วน: Replace,
  ปรับตั้งค่า: SlidersHorizontal,
  ทดสอบการทำงาน: Activity,
};

const NEXT_DUE_PRESETS = [
  { label: "30 วัน", days: 30 },
  { label: "60 วัน", days: 60 },
  { label: "90 วัน", days: 90 },
  { label: "180 วัน", days: 180 },
  { label: "1 ปี", days: 365 },
];

// ยึดวันที่ตามเวลาไทยเสมอ ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์จะได้ตรงกัน
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
}

function addDays(baseStr: string, days: number) {
  const base = new Date(baseStr || today());
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

type FormState = {
  valveId: string;
  locationQuery: string;
  performedAt: string;
  pmType: PMType;
  statusAfter: EffectiveStatus;
  inactiveReason: string;
  nextDueAt: string;
  nextDuePreset: string;
  pressureIn: string;
  pressureOut: string;
  setPointOriginal: string;
  setPointAdjusted: string;
  conditionFound: string;
  workPerformed: string;
  partsUsed: string;
  notes: string;
};

function emptyForm(): FormState {
  return {
    valveId: "",
    locationQuery: "",
    performedAt: today(),
    pmType: PM_TYPES[0],
    statusAfter: "ใช้งาน",
    inactiveReason: "",
    nextDueAt: addDays(today(), 30),
    nextDuePreset: "30",
    pressureIn: "",
    pressureOut: "",
    setPointOriginal: "",
    setPointAdjusted: "",
    conditionFound: "",
    workPerformed: "",
    partsUsed: "",
    notes: "",
  };
}

type Props = {
  valves: ValveWithBranch[];
  branches: Branch[];
  stats: PMStats;
  profile: Profile | null;
  latest: PMRecordWithValve | null;
  dueValves: DueValve[];
};

type Photo = { file: File; url: string } | null;

export default function PMRecordForm({ valves, branches, stats, profile, latest, dueValves }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [branchFilter, setBranchFilter] = useState("");
  const [beforePhoto, setBeforePhoto] = useState<Photo>(null);
  const [afterPhoto, setAfterPhoto] = useState<Photo>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function pickPhoto(setter: typeof setBeforePhoto, file: File | null) {
    setter((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return file ? { file, url: URL.createObjectURL(file) } : null;
    });
  }

  // บัญชีสาขาบันทึกได้เฉพาะจุดของสาขาตัวเอง (ตรงกับสิทธิ์ในฐานข้อมูล)
  const ownBranchId = profile?.role === "branch_staff" ? profile.branch_id : null;
  const allowed = ownBranchId ? valves.filter((v) => v.branch_id === ownBranchId) : valves;
  const canFilterBranch = profile?.role === "region_admin";
  const locationChoices = branchFilter ? allowed.filter((v) => v.branch_id === branchFilter) : allowed;
  const matchedValve = allowed.find((v) => v.id === form.valveId) ?? null;
  const pressureEditable = form.pmType === "ปรับตั้งค่า";

  const allowedIds = new Set(allowed.map((v) => v.id));
  const due = dueValves.filter((d) => allowedIds.has(d.id));

  const missing = [
    !matchedValve && "จุดติดตั้ง",
    !form.performedAt && "วันที่ตรวจสอบ",
    pressureEditable && (!form.pressureIn.trim() || !form.pressureOut.trim()) && "ความดันขาเข้า/ขาออก",
    form.statusAfter === "ไม่ได้ใช้งาน" && !form.inactiveReason.trim() && "เหตุผลที่ไม่ได้ใช้งาน",
  ].filter(Boolean) as string[];

  function selectValve(valve: ValveWithBranch) {
    setForm((prev) => ({ ...prev, valveId: valve.id, locationQuery: valveLabel(valve) }));
    setError(null);
    setSuccess(null);
  }

  function handleDueClick(valveId: string) {
    const valve = allowed.find((v) => v.id === valveId);
    if (!valve) return;
    if (branchFilter && valve.branch_id !== branchFilter) setBranchFilter("");
    selectValve(valve);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBranchFilterChange(branchId: string) {
    setBranchFilter(branchId);
    if (branchId && matchedValve && matchedValve.branch_id !== branchId) {
      setForm((prev) => ({ ...prev, valveId: "", locationQuery: "" }));
    }
  }

  function handlePerformedAtChange(value: string) {
    setForm((prev) => ({
      ...prev,
      performedAt: value,
      ...(prev.nextDuePreset && { nextDueAt: addDays(value, Number(prev.nextDuePreset)) }),
    }));
  }

  function handlePmTypeChange(type: PMType) {
    setForm((prev) => ({
      ...prev,
      pmType: type,
      ...(type !== "ปรับตั้งค่า" && {
        pressureIn: "",
        pressureOut: "",
        setPointOriginal: "",
        setPointAdjusted: "",
      }),
    }));
  }

  function handleStatusChange(status: EffectiveStatus) {
    setForm((prev) => ({
      ...prev,
      statusAfter: status,
      ...(status === "ใช้งาน" && { inactiveReason: "" }),
    }));
  }

  function clearForm() {
    setForm(emptyForm());
    pickPhoto(setBeforePhoto, null);
    pickPhoto(setAfterPhoto, null);
    setError(null);
    setSuccess(null);
  }

  function applyPreset(days: string) {
    setForm((prev) => ({ ...prev, nextDuePreset: days, nextDueAt: addDays(prev.performedAt, Number(days)) }));
  }

  async function uploadPhoto(valveId: string, file: File, label: "before" | "after") {
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `pm/${valveId}/${crypto.randomUUID()}-${label}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("valve-images").upload(path, file);
    if (uploadError) {
      throw new Error(`อัปโหลดรูป${label === "before" ? "ก่อน" : "หลัง"}ไม่สำเร็จ: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from("valve-images").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);

    if (!matchedValve) {
      setError("กรุณาเลือกจุดติดตั้งที่มีอยู่ในระบบ");
      return;
    }
    if (!form.performedAt) {
      setError("กรุณาเลือกวันที่ตรวจสอบ");
      return;
    }
    if (pressureEditable && (!form.pressureIn.trim() || !form.pressureOut.trim())) {
      setError("กรุณากรอกความดันขาเข้าและขาออก");
      return;
    }
    if (form.statusAfter === "ไม่ได้ใช้งาน" && !form.inactiveReason.trim()) {
      setError("กรุณาระบุเหตุผลที่ไม่ได้ใช้งาน");
      return;
    }
    if (form.statusAfter === "ไม่ได้ใช้งาน" && form.inactiveReason.includes("ชำรุด")) {
      setError('เหตุผลมีคำว่า "ชำรุด" — กรุณาเลือกสถานะ "ชำรุด" แทน');
      return;
    }

    const dbStatus: ValveStatus = form.statusAfter === "ชำรุด" ? "ไม่ได้ใช้งาน" : form.statusAfter;
    const trimmedReason = form.inactiveReason.trim();
    const finalReason =
      form.statusAfter === "ใช้งาน"
        ? null
        : form.statusAfter === "ชำรุด"
          ? trimmedReason
            ? (trimmedReason.includes("ชำรุด") ? trimmedReason : `ชำรุด ${trimmedReason}`)
            : "ชำรุด"
          : trimmedReason;

    setSubmitting(true);
    try {
      const [photoBeforeUrl, photoAfterUrl] = await Promise.all([
        beforePhoto ? uploadPhoto(matchedValve.id, beforePhoto.file, "before") : Promise.resolve(null),
        afterPhoto ? uploadPhoto(matchedValve.id, afterPhoto.file, "after") : Promise.resolve(null),
      ]);

      const supabase = createClient();

      const { data: inserted, error: insertError } = await supabase
        .from("pm_history")
        .insert({
          valve_id: matchedValve.id,
          performed_at: form.performedAt,
          title: form.pmType,
          pm_type: form.pmType,
          description: form.notes.trim() || null,
          pressure_in: form.pressureIn ? Number(form.pressureIn) : null,
          pressure_out: form.pressureOut ? Number(form.pressureOut) : null,
          set_point_original: form.setPointOriginal ? Number(form.setPointOriginal) : null,
          set_point_adjusted: form.setPointAdjusted ? Number(form.setPointAdjusted) : null,
          condition_found: form.conditionFound.trim() || null,
          work_performed: form.workPerformed.trim() || null,
          parts_used: form.partsUsed.trim() || null,
          next_due_at: form.nextDueAt || null,
          status_after: dbStatus,
          photo_before_url: photoBeforeUrl,
          photo_after_url: photoAfterUrl,
          created_by: profile?.id ?? null,
          created_by_name: profile?.full_name ?? null,
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(`บันทึกไม่สำเร็จ: ${insertError.message}`);
      }

      const { error: statusError } = await supabase
        .from("valves")
        .update({ status: dbStatus, inactive_reason: finalReason })
        .eq("id", matchedValve.id);

      if (statusError) {
        throw new Error(`บันทึก PM สำเร็จ แต่อัปเดตสถานะวาล์วไม่สำเร็จ: ${statusError.message}`);
      }

      if (inserted?.id) {
        fetch("/api/telegram/notify-pm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recordId: inserted.id }),
        }).catch(() => {});
      }

      clearForm();
      setSuccess(valveLabel(matchedValve));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาดที่ไม่คาดคิด");
    } finally {
      setSubmitting(false);
    }
  }

  const currentStatus = matchedValve ? getEffectiveStatus(matchedValve) : null;

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-r from-[#02103a] via-[#083a8f] to-[#0b78d0] p-5 text-white shadow-lg sm:px-7">
        <div className="flex items-center gap-4">
          <IconTile icon={PmIcon} tone="amber" className="h-14 w-14 rounded-2xl" iconClassName="h-10 w-10" />
          <div>
            <h1 className="text-lg font-extrabold leading-tight [text-shadow:0_0_22px_rgb(56_200_255/0.65)] sm:text-2xl">บันทึกซ่อมบำรุง (PM)</h1>
            <p className="mt-1 text-xs font-semibold text-cyan-200">กรอกข้อมูลการตรวจสอบและซ่อมบำรุงคอนโทรลวาล์ว</p>
          </div>
        </div>

        <dl className="grid w-full grid-cols-4 gap-2 sm:w-auto">
          <BannerStat value={stats.total} label="บันทึกทั้งหมด" className="text-white" />
          <BannerStat value={stats.month} label="เดือนนี้" className="text-[#ffc83d]" />
          <BannerStat value={stats.valveTotal} label="วาล์วในระบบ" className="text-emerald-300" />
          <BannerStat value={stats.broken} label="ชำรุด" className="text-rose-300" />
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div
          className="flex min-w-0 flex-col gap-4"
          // เริ่มแก้ข้อมูลแล้วให้แถบล่างกลับมาบอกว่ายังขาดช่องไหน
          onChange={() => {
            setError(null);
            setSuccess(null);
          }}
        >
          {/* 1. จุดติดตั้ง — ไม่ใส่ overflow-hidden เพราะรายการค้นหาต้องลอยออกนอกการ์ดได้ */}
          <section className="relative z-20 rounded-2xl border border-border bg-surface shadow-sm">
            <div className="overflow-hidden rounded-t-2xl">
              <CardHeader
                icon={MapPin}
                title="1. เลือกจุดติดตั้ง"
                subtitle={ownBranchId ? `เฉพาะจุดของ${profile?.branch?.name ?? "สาขาคุณ"}` : "จุดที่เข้าตรวจ"}
                action={
                  canFilterBranch ? (
                    <select
                      value={branchFilter}
                      onChange={(e) => handleBranchFilterChange(e.target.value)}
                      aria-label="กรองตามสาขา"
                      className="w-36 shrink-0 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle sm:w-44"
                    >
                      <option value="">ทุกสาขา</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  ) : undefined
                }
              />
            </div>
            <div className="p-4.5">
              <label htmlFor="pm-valve" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                ชื่อจุดติดตั้ง <span className="text-warning">*</span>
              </label>
              <ValvePicker
                valves={locationChoices}
                selected={matchedValve}
                query={form.locationQuery}
                onQueryChange={(q) => setForm((prev) => ({ ...prev, locationQuery: q, valveId: "" }))}
                onSelect={selectValve}
              />

              <div
                className={cn(
                  "mt-3 rounded-xl border p-3.5",
                  matchedValve ? "border-success/40 bg-success-subtle/40" : "border-dashed border-border bg-surface-muted"
                )}
              >
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Auto label="รหัสวาล์ว" value={matchedValve ? (matchedValve.asset_code ?? "-") : "รอเลือกจุดติดตั้ง"} />
                  <Auto label="สาขา" value={matchedValve?.branch.name ?? "รอเลือกจุดติดตั้ง"} />
                  <Auto label="ผู้ตรวจสอบ" value={profile?.full_name ?? "-"} />
                </dl>
                {matchedValve && currentStatus && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className={cn("rounded-full px-2.5 py-1 font-bold", EFFECTIVE_STATUS_BADGE[currentStatus])}>
                      ปัจจุบัน: {EFFECTIVE_STATUS_NAME[currentStatus]}
                    </span>
                    <span>
                      {[matchedValve.valve_type, matchedValve.brand, matchedValve.size_mm && `${matchedValve.size_mm} มม.`]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. ผลการตรวจ */}
          <Card icon={ClipboardCheck} color="success" title="2. ผลการตรวจสอบ" subtitle="ประเภทงาน สถานะ และกำหนดครั้งต่อไป">
            <div className="flex flex-col gap-4.5 p-4.5">
              <div className="sm:max-w-xs">
                <Field label="วันที่ตรวจสอบ" required hint={form.performedAt ? formatThaiDate(form.performedAt) : undefined}>
                  <input
                    type="date"
                    value={form.performedAt}
                    onChange={(e) => handlePerformedAtChange(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold text-muted-foreground">ประเภทงาน</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {PM_TYPES.map((type) => {
                    const Icon = PM_TYPE_ICONS[type];
                    const checked = form.pmType === type;
                    return (
                      <label
                        key={type}
                        className={cn(
                          "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-xs font-semibold sm:gap-2.5 sm:px-3 sm:text-[13px] transition-colors has-focus-visible:ring-4 has-focus-visible:ring-primary-subtle",
                          checked
                            ? "border-primary bg-primary-subtle text-primary"
                            : "border-border text-foreground hover:border-primary/50"
                        )}
                      >
                        <input
                          type="radio"
                          name="pm-type"
                          value={type}
                          checked={checked}
                          onChange={() => handlePmTypeChange(type)}
                          className="sr-only"
                        />
                        <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={2.25} />
                        {type}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold text-muted-foreground">
                  สถานะวาล์วหลังการตรวจ <span className="text-warning">*</span>
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {STATUSES.map((status) => {
                    const checked = form.statusAfter === status;
                    const color = EFFECTIVE_STATUS_COLORS[status];
                    return (
                      <label
                        key={status}
                        className={cn(
                          "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center text-xs font-bold transition-colors has-focus-visible:ring-4 has-focus-visible:ring-primary-subtle sm:flex-row sm:justify-center sm:text-[13px]",
                          checked ? "text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                        )}
                        style={checked ? { borderColor: color, background: `${color}1f` } : undefined}
                      >
                        <input
                          type="radio"
                          name="pm-status"
                          value={status}
                          checked={checked}
                          onChange={() => handleStatusChange(status)}
                          className="sr-only"
                        />
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: color }} />
                        {EFFECTIVE_STATUS_NAME[status]}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {form.statusAfter !== "ใช้งาน" && (
                <Field
                  label={form.statusAfter === "ชำรุด" ? "รายละเอียดอาการชำรุด" : "เหตุผลที่ไม่ได้ใช้งาน"}
                  required={form.statusAfter === "ไม่ได้ใช้งาน"}
                  hint={form.statusAfter === "ชำรุด" ? 'ระบบจะบันทึกเหตุผลโดยขึ้นต้นด้วยคำว่า "ชำรุด" เสมอ' : undefined}
                >
                  <input
                    value={form.inactiveReason}
                    onChange={(e) => set("inactiveReason", e.target.value)}
                    placeholder={
                      form.statusAfter === "ชำรุด"
                        ? 'รายละเอียดเพิ่มเติม (ถ้ามี) เช่น "ตัวตั้งเวลาใช้ไม่ได้"'
                        : "เช่น ปิดน้ำชั่วคราว, ยังไม่เปิดใช้งาน"
                    }
                    className={inputClass}
                  />
                </Field>
              )}

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">กำหนดบำรุงครั้งต่อไป</span>
                <div className="flex flex-wrap items-center gap-2">
                  {NEXT_DUE_PRESETS.map((p) => (
                    <button
                      key={p.days}
                      type="button"
                      onClick={() => applyPreset(String(p.days))}
                      aria-pressed={form.nextDuePreset === String(p.days)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        form.nextDuePreset === String(p.days)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                  <input
                    type="date"
                    aria-label="วันที่กำหนดบำรุงครั้งต่อไป"
                    value={form.nextDueAt}
                    onChange={(e) => setForm((prev) => ({ ...prev, nextDueAt: e.target.value, nextDuePreset: "" }))}
                    className={cn(inputClass, "w-full sm:w-44")}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {form.nextDueAt ? `ครบกำหนด ${formatThaiDate(form.nextDueAt)}` : "ยังไม่กำหนดวัน"} · ปุ่มช่วงเวลานับจากวันที่ตรวจสอบ
                </p>
              </div>
            </div>
          </Card>

          {/* 3. ความดัน */}
          <Card
            icon={Gauge}
            color="warning"
            title="3. ค่าความดัน"
            subtitle={pressureEditable ? "Inlet / Outlet Pressure Reading" : 'กรอกได้เฉพาะประเภทงาน "ปรับตั้งค่า"'}
          >
            {!pressureEditable && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-4.5 py-2.5">
                <span className="text-xs text-muted-foreground">ต้องการบันทึกค่าความดัน?</span>
                <button
                  type="button"
                  onClick={() => handlePmTypeChange("ปรับตั้งค่า")}
                  className="rounded-lg border border-primary px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary-subtle"
                >
                  เปลี่ยนประเภทงานเป็น &ldquo;ปรับตั้งค่า&rdquo;
                </button>
              </div>
            )}
            <div className={cn("grid grid-cols-2 items-end gap-3 p-4.5", !pressureEditable && "opacity-60")}>
              <Field label="ความดันขาเข้า (Inlet)" required={pressureEditable}>
                <UnitInput value={form.pressureIn} onChange={(v) => set("pressureIn", v)} disabled={!pressureEditable} />
              </Field>
              <Field label="ความดันขาออก (Outlet)" required={pressureEditable}>
                <UnitInput value={form.pressureOut} onChange={(v) => set("pressureOut", v)} disabled={!pressureEditable} />
              </Field>
              <Field label="ค่าตั้งเดิม (Set Point)">
                <UnitInput
                  value={form.setPointOriginal}
                  onChange={(v) => set("setPointOriginal", v)}
                  disabled={!pressureEditable}
                />
              </Field>
              <Field label="ค่าตั้งใหม่ (Adjusted)">
                <UnitInput
                  value={form.setPointAdjusted}
                  onChange={(v) => set("setPointAdjusted", v)}
                  disabled={!pressureEditable}
                />
              </Field>
            </div>
          </Card>

          {/* 4. รายละเอียดงาน */}
          <Card icon={FileText} color="primary" title="4. รายละเอียดการปฏิบัติงาน">
            <div className="grid grid-cols-1 gap-4 p-4.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="สภาพวาล์วที่พบ">
                  <textarea
                    value={form.conditionFound}
                    onChange={(e) => set("conditionFound", e.target.value)}
                    rows={3}
                    placeholder="อธิบายสภาพวาล์วที่พบ เช่น มีรอยรั่ว, สนิม, Diaphragm เสื่อมสภาพ..."
                    className={cn(inputClass, "resize-y")}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="งานที่ดำเนินการ">
                  <textarea
                    value={form.workPerformed}
                    onChange={(e) => set("workPerformed", e.target.value)}
                    rows={3}
                    placeholder="รายละเอียดงานซ่อมบำรุงที่ดำเนินการ..."
                    className={cn(inputClass, "resize-y")}
                  />
                </Field>
              </div>
              <Field label="อะไหล่ที่ใช้">
                <input
                  value={form.partsUsed}
                  onChange={(e) => set("partsUsed", e.target.value)}
                  placeholder="เช่น Diaphragm, O-ring, Spring"
                  className={inputClass}
                />
              </Field>
              <Field label="หมายเหตุ">
                <input
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="หมายเหตุเพิ่มเติม"
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          {/* 5. รูปภาพ */}
          <Card icon={ImagePlus} color="purple" title="5. รูปภาพประกอบ" subtitle="ภาพก่อน / หลัง การบำรุงรักษา">
            <div className="grid grid-cols-1 gap-4 p-4.5 sm:grid-cols-2">
              <PhotoPicker
                label="ก่อนดำเนินการ (Before)"
                labelClassName="text-warning"
                photo={beforePhoto}
                onChange={(file) => pickPhoto(setBeforePhoto, file)}
              />
              <PhotoPicker
                label="หลังดำเนินการ (After)"
                labelClassName="text-success"
                photo={afterPhoto}
                onChange={(file) => pickPhoto(setAfterPhoto, file)}
              />
            </div>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-20">
          <Card
            icon={due.length > 0 ? BellRing : AlertTriangle}
            color="danger"
            title="ถึงกำหนดบำรุง"
            subtitle={due.length > 0 ? `${due.length} จุด กดเพื่อเลือกลงฟอร์ม` : "ไม่มีจุดที่ถึงกำหนดใน 7 วัน"}
          >
            {due.length > 0 ? (
              <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                {due.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => handleDueClick(d.id)}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-surface-muted"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-foreground">{d.location ?? d.asset_code ?? "-"}</span>
                        <span className="block truncate text-[11px] text-muted-foreground">{d.branch_name}</span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold",
                          d.overdue ? "bg-danger-subtle text-danger" : "bg-warning-subtle text-warning"
                        )}
                      >
                        {d.overdue ? `เกิน ${Math.abs(d.diff_days)} วัน` : d.diff_days === 0 ? "วันนี้" : `อีก ${d.diff_days} วัน`}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3.5 py-5 text-center text-xs text-muted-foreground">ไม่มีรายการ</p>
            )}
          </Card>

          <Card icon={CheckCircle2} color="success" title="บันทึกล่าสุด">
            {latest ? (
              <div className="p-3.5">
                <div className="text-xs font-bold text-foreground">
                  {latest.valve.location ?? latest.valve.asset_code ?? latest.valve_id.slice(0, 8).toUpperCase()}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {[latest.valve.asset_code, latest.valve.branch.name].filter(Boolean).join(" · ")}
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {latest.pm_type} · {formatThaiDate(latest.performed_at)}
                </div>
                {latest.created_by_name && (
                  <div className="mt-0.5 text-[11px] text-muted-foreground">โดย {latest.created_by_name}</div>
                )}
              </div>
            ) : (
              <p className="p-4 text-center text-xs text-muted-foreground">ยังไม่มีบันทึก</p>
            )}
          </Card>
        </aside>
      </div>

      <div className="sticky bottom-3 z-10 flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-3 shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="min-w-0 flex-1 text-[13px] font-semibold" aria-live="polite">
          {error ? (
            <p className="text-danger">{error}</p>
          ) : success ? (
            <p className="flex items-center gap-2 text-success">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" strokeWidth={2.5} />
              บันทึกข้อมูลสำเร็จ: {success}
            </p>
          ) : missing.length > 0 ? (
            <p className="text-muted-foreground">
              <span className="text-warning">ยังต้องกรอก:</span> {missing.join(", ")}
            </p>
          ) : (
            <p className="text-success">ข้อมูลที่จำเป็นครบแล้ว พร้อมบันทึก</p>
          )}
        </div>

        <div className="flex shrink-0 gap-2.5">
          <button
            type="button"
            onClick={clearForm}
            disabled={submitting}
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2.25} />
            ล้างฟอร์ม
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] px-6 py-2.5 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90 disabled:opacity-70 sm:flex-none"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" strokeWidth={2.25} />}
            {submitting ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary-subtle sm:text-sm";

function Card({
  children,
  ...header
}: React.ComponentProps<typeof CardHeader> & { children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <CardHeader {...header} />
      {children}
    </section>
  );
}

function BannerStat({ value, label, className }: { value: number; label: string; className: string }) {
  return (
    <div className="flex flex-col-reverse justify-end rounded-xl border border-white/20 bg-white/10 px-2 py-2 text-center sm:min-w-24 sm:px-3">
      <dt className="mt-1 text-[10px] font-semibold leading-tight text-white/80 sm:text-[11px]">{label}</dt>
      <dd className={cn("font-display text-xl font-extrabold leading-none sm:text-2xl", className)}>{value}</dd>
    </div>
  );
}

function Auto({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
        {label}
        <span className="rounded-full bg-success-subtle px-1.5 py-px text-[9px] font-bold text-success">✓ Auto</span>
      </dt>
      <dd className="mt-0.5 wrap-break-word text-[13px] font-bold text-foreground">{value}</dd>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">
        {label} {required && <span className="text-warning">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  );
}

function UnitInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      <input
        type="number"
        step="0.01"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="0.00"
        className={cn(inputClass, "pr-11", disabled && "cursor-not-allowed bg-surface-muted text-muted-foreground")}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-muted-foreground">
        Bar
      </span>
    </div>
  );
}

function PhotoPicker({
  label,
  labelClassName,
  photo,
  onChange,
}: {
  label: string;
  labelClassName?: string;
  photo: Photo;
  onChange: (file: File | null) => void;
}) {
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
    if (file) onChange(file);
  }

  return (
    <div>
      <span className={cn("mb-1.5 block text-xs font-bold", labelClassName)}>{label}</span>
      {photo ? (
        <div className="relative h-40 w-full overflow-hidden rounded-xl border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt={label} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`ลบรูป${label}`}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-3 text-center text-muted-foreground transition-colors hover:border-primary hover:text-primary has-focus-visible:border-primary",
            dragging ? "border-primary bg-primary-subtle text-primary" : "border-border"
          )}
        >
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              onChange(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
          <ImagePlus className="h-7 w-7" strokeWidth={1.75} />
          <span className="text-xs font-semibold">แตะเพื่อเลือกรูป หรือลากไฟล์มาวาง</span>
          <span className="text-[10.5px]">รองรับ JPG, PNG, HEIC (ไม่เกิน 10MB)</span>
        </label>
      )}
    </div>
  );
}
