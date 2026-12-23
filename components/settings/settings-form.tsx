"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  Megaphone,
  Info,
  MessageSquareText,
  Building2,
  Save,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import PageBanner, { BANNER_COLORS } from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { GearIcon } from "@/components/ui/vams-icons";
import { cn } from "@/lib/utils";
import { AppSettings, Branch } from "@/types";

type Props = {
  branches: Branch[];
  settings: AppSettings;
};

type TestResult = { ok: boolean; message?: string };
type PreviewItem = { label: string; chatId: string; text: string };
type DigestResult = { sent: string[]; errors: string[]; flaggedCount: number } | { error: string };

export default function SettingsForm({ branches, settings }: Props) {
  const router = useRouter();

  const [regionChatId, setRegionChatId] = useState(settings.telegram_region_chat_id ?? "");
  const [regionInviteLink, setRegionInviteLink] = useState(settings.telegram_region_invite_link ?? "");
  const [chatIds, setChatIds] = useState<Record<string, string>>(
    Object.fromEntries(branches.map((b) => [b.id, b.telegram_chat_id ?? ""]))
  );
  const [inviteLinks, setInviteLinks] = useState<Record<string, string>>(
    Object.fromEntries(branches.map((b) => [b.id, b.telegram_invite_link ?? ""]))
  );

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});

  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewItem[] | null>(null);

  const [digestLoading, setDigestLoading] = useState(false);
  const [digestResult, setDigestResult] = useState<DigestResult | null>(null);

  // ผลลัพธ์อยู่ท้ายหน้า เลื่อนไปให้เห็นเมื่อมาถึง
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (previewData || digestResult) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [previewData, digestResult]);

  async function handleTest(chatId: string, label: string, key: string) {
    if (!chatId.trim()) return;
    setTestingKey(key);
    setTestResults((prev) => ({ ...prev, [key]: { ok: false, message: undefined } }));

    try {
      const res = await fetch("/api/telegram/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: chatId.trim(), label }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "ทดสอบไม่สำเร็จ");
      setTestResults((prev) => ({ ...prev, [key]: { ok: true } }));
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [key]: { ok: false, message: err instanceof Error ? err.message : "เกิดข้อผิดพลาด" },
      }));
    } finally {
      setTestingKey(null);
    }
  }

  async function handleSaveAll() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const supabase = createClient();

      const { error: settingsError } = await supabase
        .from("app_settings")
        .update({
          telegram_region_chat_id: regionChatId.trim() || null,
          telegram_region_invite_link: regionInviteLink.trim() || null,
        })
        .eq("id", 1);
      if (settingsError) throw new Error(settingsError.message);

      const results = await Promise.all(
        branches.map((b) =>
          supabase
            .from("branches")
            .update({
              telegram_chat_id: chatIds[b.id]?.trim() || null,
              telegram_invite_link: inviteLinks[b.id]?.trim() || null,
            })
            .eq("id", b.id)
        )
      );
      const failed = results.find((r) => r.error);
      if (failed?.error) throw new Error(failed.error.message);

      setSaveMessage("บันทึกเรียบร้อย");
      router.refresh();
    } catch (err) {
      setSaveMessage(err instanceof Error ? `บันทึกไม่สำเร็จ: ${err.message}` : "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  }

  async function handlePreview() {
    setPreviewLoading(true);
    setPreviewData(null);
    try {
      const res = await fetch("/api/telegram/send-digest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dryRun: true }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "โหลดตัวอย่างไม่สำเร็จ");
      setPreviewData(body.preview);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleSendNow() {
    if (!confirm("ยืนยันส่งข้อความแจ้งเตือนจริงไปยัง Telegram ตอนนี้เลยหรือไม่?")) return;

    setDigestLoading(true);
    setDigestResult(null);
    try {
      const res = await fetch("/api/telegram/send-digest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dryRun: false }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "ส่งไม่สำเร็จ");
      setDigestResult(body);
    } catch (err) {
      setDigestResult({ error: err instanceof Error ? err.message : "เกิดข้อผิดพลาด" });
    } finally {
      setDigestLoading(false);
    }
  }

  const filled = (map: Record<string, string>) => branches.filter((br) => (map[br.id] ?? "").trim()).length;
  const lastRun = settings.last_alert_run_at
    ? new Date(settings.last_alert_run_at).toLocaleString("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Bangkok",
      })
    : null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <PageBanner
        icon={GearIcon}
        tone="slate"
        title="ตั้งค่า"
        subtitle="การแจ้งเตือน PM ค้างกำหนดผ่าน Telegram (เฉพาะผู้ดูแลระดับเขต)"
        stats={[
          { value: regionChatId.trim() ? "✓" : "–", label: "แชทกลางเขต", className: BANNER_COLORS.green },
          { value: `${filled(chatIds)}/${branches.length}`, label: "แชทสาขา", className: BANNER_COLORS.plain },
          { value: `${filled(inviteLinks)}/${branches.length}`, label: "ลิงก์เชิญสาขา", className: BANNER_COLORS.gold },
        ]}
      />

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-border bg-surface px-4 py-3 text-xs shadow-sm">
        <span className="text-muted-foreground">cron แจ้งเตือนรันครั้งล่าสุด:</span>
        {lastRun ? (
          <>
            <span className="font-semibold text-foreground">{lastRun}</span>
            {settings.last_alert_run_status && (
              <span className={cn(settings.last_alert_run_status.startsWith("error") ? "text-danger" : "text-success")}>
                ({settings.last_alert_run_status})
              </span>
            )}
          </>
        ) : (
          <span className="text-muted-foreground">ยังไม่เคยรัน</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel icon={Megaphone} color="purple" title="แชทกลางเขต 10" subtitle="รับสรุปภาพรวมทุกสาขาทุกวัน">
            <div className="grid grid-cols-1 gap-3 p-4.5 md:grid-cols-2">
              <div>
                <span className={labelClass}>Chat ID ของกลุ่ม</span>
                <div className="flex items-center gap-2">
                  <input
                    value={regionChatId}
                    onChange={(e) => setRegionChatId(e.target.value)}
                    placeholder="เช่น -1001234567890"
                    aria-label="Chat ID ของกลุ่มกลางเขต"
                    className={inputClass}
                  />
                  <TestButton
                    disabled={!regionChatId.trim()}
                    testing={testingKey === "region"}
                    result={testResults["region"]}
                    onClick={() => handleTest(regionChatId, "เขต 10 (สรุปรวม)", "region")}
                  />
                </div>
                <TestError result={testResults["region"]} />
              </div>
              <label className="block">
                <span className={labelClass}>ลิงก์เชิญเข้ากลุ่ม</span>
                <input
                  value={regionInviteLink}
                  onChange={(e) => setRegionInviteLink(e.target.value)}
                  placeholder="https://t.me/+xxxxxxxxxxxx"
                  className={inputClass}
                />
              </label>
            </div>
          </Panel>

          <Panel icon={Building2} title="แชทรายสาขา" subtitle={`${branches.length} สาขา (ไม่บังคับ)`}>
            <p className="border-b border-border bg-surface-muted px-4.5 py-3 text-xs leading-relaxed text-muted-foreground">
              ไม่จำเป็นต้องตั้งค่าส่วนนี้ก็ได้ — ถ้าอยากรวมทุกสาขาไว้กลุ่มเดียว (ให้ตัวแทนแต่ละสาขาอยู่กลุ่มกลาง) แค่ตั้งค่า
              &quot;แชทกลางเขต 10&quot; ด้านบนก็พอ สรุปที่ส่งไปจะแสดงครบทุกสาขาที่มีรายการค้างอยู่แล้ว ส่วนนี้มีไว้เผื่อบางสาขาอยากแยกกลุ่มของตัวเองเพิ่มเติม
            </p>
            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              {branches.map((b) => (
                <fieldset key={b.id} className="min-w-0 rounded-xl border border-border p-3">
                  <legend className="px-1.5 text-xs font-bold text-foreground">{b.name}</legend>
                  <div className="flex items-center gap-2">
                    <input
                      value={chatIds[b.id] ?? ""}
                      onChange={(e) => setChatIds((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      placeholder="Chat ID (ไม่บังคับ)"
                      aria-label={`Chat ID ${b.name}`}
                      className={inputClass}
                    />
                    <TestButton
                      disabled={!(chatIds[b.id] ?? "").trim()}
                      testing={testingKey === b.id}
                      result={testResults[b.id]}
                      onClick={() => handleTest(chatIds[b.id] ?? "", b.name, b.id)}
                    />
                  </div>
                  <TestError result={testResults[b.id]} />
                  <input
                    value={inviteLinks[b.id] ?? ""}
                    onChange={(e) => setInviteLinks((prev) => ({ ...prev, [b.id]: e.target.value }))}
                    placeholder="ลิงก์เชิญเข้ากลุ่ม (ไม่บังคับ)"
                    aria-label={`ลิงก์เชิญ ${b.name}`}
                    className={cn(inputClass, "mt-2")}
                  />
                </fieldset>
              ))}
            </div>
          </Panel>
        </div>

        <aside className="lg:sticky lg:top-20">
          <Panel icon={Info} title="วิธีตั้งค่า Telegram" subtitle="ทำครั้งเดียว ใช้ได้ทุกกลุ่ม">
            <ol className="flex flex-col gap-3 p-4 text-xs leading-relaxed text-muted-foreground">
              <Step n={1}>สร้างบอทผ่าน Telegram: คุยกับ <b className="text-foreground">@BotFather</b> → พิมพ์ <span className="font-mono">/newbot</span> → ตั้งชื่อ แล้วจะได้ Bot Token มา (ให้ผู้ดูแลระบบนำไปตั้งค่าใน Vercel)</Step>
              <Step n={2}>เพิ่มบอทเข้ากลุ่ม Telegram ของแต่ละสาขา (และกลุ่มกลางของเขต 10)</Step>
              <Step n={3}>หา Chat ID ของกลุ่ม: เพิ่ม <b className="text-foreground">@RawDataBot</b> เข้ากลุ่มชั่วคราว บอทจะตอบกลับ Chat ID (ตัวเลขติดลบ เช่น -1001234567890) แล้วเอาบอทออกได้เลย</Step>
              <Step n={4}>นำ Chat ID มากรอกในแบบฟอร์ม แล้วกด &quot;ทดสอบ&quot; เพื่อเช็กว่าเชื่อมต่อถูกต้อง</Step>
              <Step n={5}>(ไม่บังคับ) หาลิงก์เชิญเข้ากลุ่ม: เปิดกลุ่ม → แตะชื่อกลุ่ม → &quot;Invite Link&quot; หรือ &quot;เชิญผ่านลิงก์&quot; → คัดลอกลิงก์ (ขึ้นต้นด้วย https://t.me/+) มากรอกไว้ พนักงานจะกดลิงก์หรือสแกน QR เข้ากลุ่มเองได้จากหน้าแดชบอร์ด ไม่ต้องเชิญทีละคน</Step>
            </ol>
          </Panel>
        </aside>
      </div>

      <div ref={resultRef} className="flex scroll-mb-28 flex-col gap-4 empty:hidden">
        {previewData && (
          <Panel icon={MessageSquareText} title="ตัวอย่างข้อความ" subtitle={`${previewData.length} ข้อความที่จะส่ง`}>
            <div className="grid grid-cols-1 gap-3 p-4.5 md:grid-cols-2">
              {previewData.length === 0 ? (
                <p className="text-xs text-muted-foreground">ยังไม่มีสาขาไหนตั้งค่า Chat ID ไว้</p>
              ) : (
                previewData.map((p, i) => (
                  <div key={i} className="min-w-0 rounded-lg border border-border bg-surface-muted p-3">
                    <div className="mb-1.5 text-[11px] font-bold text-foreground">{p.label}</div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-[11px] text-muted-foreground">
                      {p.text.replace(/<\/?b>/g, "")}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </Panel>
        )}

        {digestResult && (
          <div className="rounded-2xl border border-border bg-surface p-4.5 text-xs shadow-sm">
            {"error" in digestResult ? (
              <p className="text-danger">{digestResult.error}</p>
            ) : (
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  ส่งสำเร็จ {digestResult.sent.length} แชท จากทั้งหมด {digestResult.flaggedCount} รายการที่ต้องแจ้งเตือน
                </p>
                {digestResult.errors.length > 0 && <p className="text-danger">ผิดพลาด: {digestResult.errors.join(", ")}</p>}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-border bg-surface p-3 shadow-xl sm:p-4">
        <span className="text-[13px] font-semibold text-muted-foreground empty:hidden" aria-live="polite">
          {saveMessage}
        </span>

        <div className="flex flex-1 flex-wrap justify-end gap-2.5">
          <button type="button" onClick={handlePreview} disabled={previewLoading} className={secondaryButton}>
            {previewLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" strokeWidth={2.25} />}
            <span>ดูตัวอย่าง<span className="hidden sm:inline">ข้อความวันนี้</span></span>
          </button>

          <button
            type="button"
            onClick={handleSendNow}
            disabled={digestLoading}
            className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-warning/40 bg-warning-subtle px-4 py-2.5 text-sm font-semibold text-warning hover:bg-warning/20 disabled:opacity-70 sm:flex-none"
          >
            {digestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" strokeWidth={2.25} />}
            <span>ส่งสรุป<span className="hidden sm:inline">ตอนนี้</span></span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] px-6 py-2.5 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90 disabled:opacity-70 sm:w-auto"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" strokeWidth={2.25} />}
            บันทึกการตั้งค่า
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-[11px] font-bold text-primary">
        {n}
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

function TestError({ result }: { result?: TestResult }) {
  if (!result || result.ok || !result.message) return null;
  return <span className="mt-1 block text-[11px] text-danger">{result.message}</span>;
}

function TestButton({
  disabled,
  testing,
  result,
  onClick,
}: {
  disabled: boolean;
  testing: boolean;
  result?: TestResult;
  onClick: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || testing}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
      >
        {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" strokeWidth={2.25} />}
        ทดสอบ
      </button>
      {result?.ok === true && <CheckCircle2 className="h-4 w-4 text-success" strokeWidth={2.25} />}
      {result && !result.ok && result.message && (
        <span title={result.message}>
          <XCircle className="h-4 w-4 text-danger" strokeWidth={2.25} />
        </span>
      )}
    </div>
  );
}

const inputClass =
  "w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle";

const labelClass = "mb-1.5 block text-xs font-semibold text-muted-foreground";

const secondaryButton =
  "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted disabled:opacity-70 sm:flex-none";
