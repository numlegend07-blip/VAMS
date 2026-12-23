"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import { useTheme } from "next-themes";
import { Camera, Check, ExternalLink, Loader2, MapPin, X as XIcon } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { createClient } from "@/lib/supabase/client";
import { ValveWithBranch } from "@/types";
import { cn } from "@/lib/utils";
import { MAX_VALVE_IMAGES, uploadValveImage } from "@/lib/valve-images";
import { formatThaiDate } from "@/lib/format";
import {
  EffectiveStatus,
  EFFECTIVE_STATUS_COLORS,
  EFFECTIVE_STATUS_LABEL,
  EFFECTIVE_STATUS_TEXT_COLOR,
  getEffectiveStatus,
} from "@/lib/valve-effective-status";

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const OSM_CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

type BaseMap = "street" | "satellite" | "plain";

const BASE_MAPS: { id: BaseMap; label: string }[] = [
  { id: "street", label: "ถนน" },
  { id: "satellite", label: "ดาวเทียม" },
  { id: "plain", label: "เรียบ" },
];

function tilesFor(base: BaseMap, isDark: boolean) {
  if (base === "street") return { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: OSM_CREDIT };
  if (base === "satellite") return { url: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, attribution: 'Imagery &copy; <a href="https://www.esri.com">Esri</a>' };
  return {
    url: `${ESRI}/Canvas/World_${isDark ? "Dark" : "Light"}_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    attribution: `&copy; <a href="https://www.esri.com">Esri</a>, HERE, Garmin, ${OSM_CREDIT}`,
  };
}

// สัญลักษณ์ในหมุดต่างกันตามสถานะด้วย ไม่พึ่งสีอย่างเดียว
const PIN_GLYPHS: Record<EffectiveStatus, string> = {
  ใช้งาน: '<path d="M15 7.5c3 4 5 6.4 5 8.8a5 5 0 0 1-10 0c0-2.4 2-4.8 5-8.8Z" fill="#fff"/>',
  ไม่ได้ใช้งาน: '<path d="M12 10v9M18 10v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  ชำรุด: '<path d="M15 8.5v7M15 20v.2" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>',
};

function statusIcon(status: EffectiveStatus) {
  return L.divIcon({
    className: "valve-pin",
    html: `<svg width="30" height="38" viewBox="0 0 30 38"><path d="M15 1.5C7.5 1.5 1.5 7.4 1.5 14.8 1.5 24.5 15 36.5 15 36.5s13.5-12 13.5-21.7C28.5 7.4 22.5 1.5 15 1.5Z" fill="${EFFECTIVE_STATUS_COLORS[status]}" stroke="#fff" stroke-width="2.5"/>${PIN_GLYPHS[status]}</svg>`,
    iconSize: [30, 38],
    iconAnchor: [15, 37],
    popupAnchor: [0, -34],
    tooltipAnchor: [0, -34],
  });
}

const STATUS_ICONS = {
  ใช้งาน: statusIcon("ใช้งาน"),
  ไม่ได้ใช้งาน: statusIcon("ไม่ได้ใช้งาน"),
  ชำรุด: statusIcon("ชำรุด"),
};

const POPUP_HEADERS: Record<EffectiveStatus, string> = {
  ใช้งาน: "from-[#059669] to-[#065f46]",
  ไม่ได้ใช้งาน: "from-[#7c3aed] to-[#4c1d95]",
  ชำรุด: "from-[#dc2626] to-[#991b1b]",
};

type Props = {
  valves: ValveWithBranch[];
  editable?: boolean;
  focusValveId?: string | null;
  /** วันที่บันทึก PM ล่าสุด แยกตาม id วาล์ว */
  lastInspected: Record<string, string>;
};

function FocusValve({ valveId }: { valveId: string | null }) {
  const map = useMap();

  useEffect(() => {
    if (!valveId) return;
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && layer.options.alt === valveId) {
        map.setView(layer.getLatLng(), 17);
        layer.openPopup();
      }
    });
  }, [map, valveId]);

  return null;
}

function FitBounds({ bounds, hasFocus }: { bounds: [number, number][]; hasFocus: boolean }) {
  const map = useMap();
  // จัดมุมมองใหม่เฉพาะตอนชุดพิกัดเปลี่ยน ไม่ใช่ทุกครั้งที่วาดใหม่ (ไม่งั้นลากหมุดแล้วแผนที่จะซูมออกเอง)
  const key = bounds.join("|");
  const [initialKey] = useState(key);

  useEffect(() => {
    // เข้ามาจากหน้ารายละเอียดวาล์ว : อย่าซูมออกทับจุดที่โฟกัสไว้
    if (bounds.length === 0 || (hasFocus && key === initialKey)) return;
    map.closePopup();
    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    } else {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);

  return null;
}

export default function ValveMap({ valves, editable = false, focusValveId = null, lastInspected }: Props) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [base, setBase] = useState<BaseMap>("street");
  const tiles = tilesFor(base, isDark);

  const [positions, setPositions] = useState<Record<string, [number, number]>>({});
  const [confirming, setConfirming] = useState<Record<string, boolean>>({});
  const [saveStatus, setSaveStatus] = useState<Record<string, "saving" | "error" | undefined>>({});

  const points = useMemo(
    () =>
      valves
        .filter((v) => v.latitude != null && v.longitude != null)
        .map((v) => ({ ...v, latitude: v.latitude as number, longitude: v.longitude as number })),
    [valves]
  );

  const bounds = points.map((v) => [v.latitude, v.longitude] as [number, number]);

  async function handleSavePosition(id: string) {
    const pos = positions[id];
    if (!pos) return;

    setSaveStatus((s) => ({ ...s, [id]: "saving" }));
    const supabase = createClient();
    const { error } = await supabase
      .from("valves")
      .update({ latitude: pos[0], longitude: pos[1] })
      .eq("id", id);

    if (error) {
      setSaveStatus((s) => ({ ...s, [id]: "error" }));
      return;
    }

    setSaveStatus((s) => ({ ...s, [id]: undefined }));
    setConfirming((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleCancelPosition(id: string) {
    setPositions((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setConfirming((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSaveStatus((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  return (
    <div className="relative h-full w-full">
      <div role="group" aria-label="ชนิดแผนที่" className="absolute right-3 top-3 z-10 flex gap-1 rounded-xl border border-border bg-surface/95 p-1 shadow-lg">
        {BASE_MAPS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBase(b.id)}
            aria-pressed={base === b.id}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
              base === b.id ? "bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] text-white" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {b.label}
          </button>
        ))}
      </div>

    <MapContainer
      center={[16.5, 100.5]}
      zoom={8}
      style={{ height: "100%", width: "100%", background: "var(--surface-muted)" }}
    >
      <FitBounds bounds={bounds} hasFocus={Boolean(focusValveId)} />

      <TileLayer key={tiles.url} url={tiles.url} attribution={tiles.attribution} maxZoom={19} />

      {points.map((valve) => {
        const effective = getEffectiveStatus(valve);
        const position = positions[valve.id] ?? [valve.latitude, valve.longitude];
        const isPending = confirming[valve.id] ?? false;
        const status = saveStatus[valve.id];

        return (
        <Marker
          key={valve.id}
          alt={valve.id}
          position={position}
          icon={STATUS_ICONS[effective]}
          draggable={editable}
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target as L.Marker;
              const { lat, lng } = marker.getLatLng();
              setPositions((prev) => ({ ...prev, [valve.id]: [lat, lng] }));
              setConfirming((prev) => ({ ...prev, [valve.id]: true }));
              marker.openPopup();
            },
          }}
        >
          <Tooltip direction="top">
            <b>{valve.asset_code || valve.id.slice(0, 8).toUpperCase()}</b>
            {valve.location ? ` · ${valve.location}` : ""}
          </Tooltip>
          {/* เว้นขอบให้พ้นปุ่มซูมและปุ่มสลับแผนที่ */}
          <Popup minWidth={250} maxWidth={300} maxHeight={390} autoPanPaddingTopLeft={[48, 58]} autoPanPaddingBottomRight={[12, 12]}>
            <div className={cn("sticky top-0 z-10 bg-linear-to-br px-4 py-3 pr-9 text-white", POPUP_HEADERS[effective])}>
              <div className="font-display text-base font-extrabold leading-tight">
                {valve.asset_code || valve.id.slice(0, 8).toUpperCase()}
              </div>
              <div className="mt-0.5 text-[13px] font-semibold leading-snug text-white/90">
                {valve.location ?? "ไม่ระบุตำแหน่ง"}
              </div>
            </div>

            <div className="px-4 pb-3.5 pt-3">
            {editable && isPending && (
              <div className="mb-2.5 rounded-lg border border-warning/40 bg-warning-subtle p-2.5">
                <div className="text-[11px] font-bold text-foreground">ตำแหน่งใหม่ที่ลากไว้</div>
                <div className="text-[10.5px] text-muted-foreground">
                  {position[0].toFixed(6)}, {position[1].toFixed(6)}
                </div>
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSavePosition(valve.id)}
                    disabled={status === "saving"}
                    className="flex flex-1 items-center justify-center gap-1 rounded-md bg-primary py-1 text-[11px] font-semibold text-primary-foreground disabled:opacity-60"
                  >
                    {status === "saving" ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    )}
                    บันทึกตำแหน่งใหม่
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelPosition(valve.id)}
                    disabled={status === "saving"}
                    className="flex items-center justify-center gap-1 rounded-md border border-border py-1 px-2 text-[11px] font-semibold text-foreground disabled:opacity-60"
                  >
                    <XIcon className="h-3 w-3" strokeWidth={2.5} />
                    ยกเลิก
                  </button>
                </div>
                {status === "error" && (
                  <p className="mt-1 text-[10.5px] text-danger">บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง</p>
                )}
              </div>
            )}

            <div className="text-foreground">
              <table className="w-full border-collapse text-[12.5px]">
                <tbody className="divide-y divide-border">
                  <SpecRow label="สาขา" value={valve.branch.name} valueClassName="font-bold text-primary" />
                  <SpecRow label="ชนิด" value={valve.valve_type || "-"} />
                  <SpecRow
                    label="ยี่ห้อ/ขนาด"
                    value={`${valve.brand || "-"}${valve.size_mm ? ` ${valve.size_mm} มม.` : ""}`}
                  />
                  <SpecRow label="ปีติดตั้ง" value={valve.install_year_be ? String(valve.install_year_be) : "-"} />
                  <SpecRow label="รหัสพัสดุ" value={valve.asset_code || "-"} />
                  <SpecRow label="ตรวจล่าสุด" value={lastInspected[valve.id] ? formatThaiDate(lastInspected[valve.id]) : "ยังไม่ตรวจ"} />
                  <SpecRow
                    label="สถานะ"
                    value={EFFECTIVE_STATUS_LABEL[effective]}
                    valueClassName={cn("font-extrabold", EFFECTIVE_STATUS_TEXT_COLOR[effective])}
                  />
                  {valve.status !== "ใช้งาน" && valve.inactive_reason && (
                    <SpecRow label="เหตุผล" value={valve.inactive_reason} valueClassName="font-semibold text-warning" />
                  )}
                </tbody>
              </table>

              {valve.remark && (
                <div className="mt-2 rounded-lg bg-surface-muted px-2.5 py-1.5 text-[11.5px] text-muted-foreground">
                  หมายเหตุ: {valve.remark}
                </div>
              )}
            </div>
            </div>

            {/* ต้องเป็นลูกชั้นแรกของป๊อปอัป แถบปุ่มจึงติดขอบล่างได้ตลอด */}
            <ValvePhotoBlock valve={valve}>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${position[0]},${position[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] whitespace-nowrap py-2.5 text-xs font-bold text-white! shadow-md transition-opacity hover:opacity-90"
              >
                <MapPin className="h-4 w-4" strokeWidth={2.5} />
                Google Maps
                <ExternalLink className="h-3.5 w-3.5 opacity-80" strokeWidth={2.5} />
              </a>
            </ValvePhotoBlock>
          </Popup>
        </Marker>
        );
      })}

      <FocusValve valveId={focusValveId} />
    </MapContainer>
    </div>
  );
}

function SpecRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <tr>
      <td className="whitespace-nowrap py-0.5 pr-3 align-top text-muted-foreground">{label}</td>
      <td className={cn("py-0.5 text-right align-top font-semibold text-foreground", valueClassName)}>{value}</td>
    </tr>
  );
}

function ValvePhotoBlock({ valve, children }: { valve: ValveWithBranch; children: React.ReactNode }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const images = valve.image_urls;
  const atLimit = images.length >= MAX_VALVE_IMAGES;

  async function handleDelete(url: string) {
    if (!window.confirm("ลบรูปภาพนี้ใช่หรือไม่?")) return;

    setDeletingUrl(url);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("valves")
        .update({ image_urls: images.filter((u) => u !== url) })
        .eq("id", valve.id);
      if (updateError) throw new Error(updateError.message);

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบรูปไม่สำเร็จ");
    } finally {
      setDeletingUrl(null);
    }
  }

  async function handleFiles(files: FileList) {
    const toUpload = Array.from(files).slice(0, Math.max(0, MAX_VALVE_IMAGES - images.length));
    if (toUpload.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const supabase = createClient();
      const uploadedUrls = await Promise.all(toUpload.map((file) => uploadValveImage(supabase, file, valve.id)));

      const { error: updateError } = await supabase
        .from("valves")
        .update({ image_urls: [...images, ...uploadedUrls] })
        .eq("id", valve.id);
      if (updateError) throw new Error(updateError.message);

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <div className="px-4 pb-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-1.5">
          {images.map((url) => (
            <div key={url} className="relative h-16 overflow-hidden rounded-lg border border-border">
              <a href={url} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={valve.location ?? valve.asset_code ?? "valve"}
                  className="h-full w-full object-cover"
                />
              </a>
              <button
                type="button"
                onClick={() => handleDelete(url)}
                disabled={deletingUrl === url}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white disabled:opacity-60"
              >
                {deletingUrl === url ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <XIcon className="h-3 w-3" strokeWidth={2.5} />
                )}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-10 w-full items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground">
          ยังไม่มีรูปภาพ
        </div>
      )}

      {error && <p className="mt-1 text-[10.5px] text-danger">{error}</p>}
      </div>

      <div className="sticky bottom-0 grid grid-cols-2 gap-2 border-t border-border bg-surface px-4 py-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || atLimit}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-linear-to-br from-[#fbbf24] to-[#f59e0b] whitespace-nowrap py-2.5 text-xs font-bold text-slate-900 shadow-md transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Camera className="h-4 w-4" strokeWidth={2.5} />
          )}
          {uploading ? "กำลังอัปโหลด..." : atLimit ? `ครบ ${MAX_VALVE_IMAGES} รูปแล้ว` : `เพิ่มรูป (${images.length}/${MAX_VALVE_IMAGES})`}
        </button>
        {children}
      </div>
    </>
  );
}
