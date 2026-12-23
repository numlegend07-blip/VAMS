"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, CalendarDays, ExternalLink, Images, MapPin, Plus, SlidersHorizontal } from "lucide-react";

import PageBanner from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { ValveIcon } from "@/components/ui/vams-icons";
import { Branch, PMRecord, ValveWithBranch } from "@/types";
import {
  EFFECTIVE_STATUS_COLORS,
  EFFECTIVE_STATUS_NAME,
  getEffectiveStatus,
} from "@/lib/valve-effective-status";

import DetailSpecCard from "./detail-spec-card";
import ActionButtons from "./action-buttons";
import EditValveModal from "./edit-valve-modal";
import ConfirmDataButton from "./confirm-data-button";
import HealthCard from "./health-card";
import PMTimeline from "../pm/pm-timeline";
import PMForm from "../pm/pm-form";

type Props = {
  valve: ValveWithBranch;
  pmRecords: PMRecord[];
  branches: Branch[];
};

export default function ValveInfoCard({ valve, pmRecords, branches }: Props) {
  const [showPM, setShowPM] = useState(false);
  const [showPMForm, setShowPMForm] = useState(false);

  const effective = getEffectiveStatus(valve);
  const healthScore = effective === "ใช้งาน" ? 92 : effective === "ชำรุด" ? 25 : 55;
  const hasCoordinates = valve.latitude != null && valve.longitude != null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/valves"
        className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-muted-foreground shadow-sm hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.25} />
        กลับไปหน้ารายการ
      </Link>

      <PageBanner
        icon={ValveIcon}
        tone="blue"
        title={valve.asset_code || valve.id.slice(0, 8).toUpperCase()}
        subtitle={
          <span className="flex flex-col items-start gap-2">
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" strokeWidth={2.25} />
                {valve.location ?? "ไม่ระบุตำแหน่ง"}
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" strokeWidth={2.25} />
                {valve.branch.name}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.25} />
                ปีติดตั้ง {valve.install_year_be ?? "-"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: EFFECTIVE_STATUS_COLORS[effective] }} />
              {EFFECTIVE_STATUS_NAME[effective]}
            </span>
          </span>
        }
      >
        {/* text-foreground กันหน้าต่างแก้ไขรับสีตัวอักษรขาวจากแบนเนอร์ */}
        <div className="flex flex-wrap items-center gap-2.5 text-foreground">
          <ConfirmDataButton valveId={valve.id} currentRemark={valve.remark} />
          <EditValveModal valve={valve} branches={branches} pmCount={pmRecords.length} />
        </div>
      </PageBanner>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            icon={SlidersHorizontal}
            title="ข้อมูลวาล์ว"
            subtitle={[valve.brand, valve.model].filter(Boolean).join(" ") || undefined}
          >
            <div className="p-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <DetailSpecCard title="ความดันขาเข้า" value={valve.pressure_in != null ? `${valve.pressure_in} bar` : "-"} />
                <DetailSpecCard title="ความดันขาออก" value={valve.pressure_out != null ? `${valve.pressure_out} bar` : "-"} />
                <DetailSpecCard title="อัตราการไหล" value={valve.flow_rate != null ? `${valve.flow_rate}` : "-"} />
                <DetailSpecCard title="รหัสพัสดุ" value={valve.asset_code ?? "-"} />
                <DetailSpecCard title="ขนาดวาล์ว" value={valve.size_mm != null ? `${valve.size_mm} มม.` : "-"} />
                <DetailSpecCard title="ชนิดวาล์ว" value={valve.valve_type} />
              </div>

              {valve.status !== "ใช้งาน" && valve.inactive_reason && (
                <div className="mt-3 rounded-xl border border-warning/40 bg-warning-subtle p-3.5 text-sm text-foreground">
                  <span className="font-bold text-warning">เหตุผลที่ไม่ได้ใช้งาน: </span>
                  {valve.inactive_reason}
                </div>
              )}

              {valve.remark && (
                <div className="mt-3 rounded-xl border border-border bg-surface-muted p-3.5 text-sm text-muted-foreground">
                  <span className="font-bold text-foreground">หมายเหตุ: </span>
                  {valve.remark}
                </div>
              )}

              <div className="mt-4">
                <ActionButtons
                  valveId={valve.id}
                  hasCoordinates={hasCoordinates}
                  hasPM={pmRecords.length > 0}
                  imageUrls={valve.image_urls}
                  onPMClick={() => {
                    setShowPM(true);
                    requestAnimationFrame(() =>
                      document.getElementById("pm-section")?.scrollIntoView({ behavior: "smooth", block: "start" })
                    );
                  }}
                  pmActive={showPM}
                />
              </div>
            </div>
          </Panel>

          {showPM && (
            <div id="pm-section" className="flex scroll-mt-20 flex-col gap-4">
              <PMTimeline records={pmRecords} />

              {showPMForm ? (
                <PMForm valveId={valve.id} onDone={() => setShowPMForm(false)} />
              ) : (
                <button
                  onClick={() => setShowPMForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-3 text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.25} />
                  เพิ่มบันทึก PM
                </button>
              )}
            </div>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <HealthCard score={healthScore} />

          <Panel icon={MapPin} color="danger" title="ตำแหน่งติดตั้ง">
            <div className="p-4">
              {hasCoordinates ? (
                <>
                  <p className="font-mono text-xs text-muted-foreground">
                    {valve.latitude!.toFixed(6)}, {valve.longitude!.toFixed(6)}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${valve.latitude},${valve.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] py-2.5 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90"
                  >
                    <MapPin className="h-4 w-4" strokeWidth={2.5} />
                    เปิดใน Google Maps
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" strokeWidth={2.5} />
                  </a>
                </>
              ) : (
                <p className="text-center text-xs text-muted-foreground">ยังไม่มีพิกัด กดแก้ไขข้อมูลเพื่อเพิ่ม</p>
              )}
            </div>
          </Panel>

          <Panel icon={Images} color="purple" title="รูปภาพ" subtitle={`${valve.image_urls.length} รูป`}>
            <div className="p-4">
              {valve.image_urls.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {valve.image_urls.map((url, i) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-lg border border-border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`รูปวาล์ว ${i + 1}`} className="h-24 w-full object-cover" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-muted-foreground">ยังไม่มีรูปภาพ เพิ่มได้จากแผนที่หรือแก้ไขข้อมูล</p>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
