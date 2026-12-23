"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { BellRing, Check, Copy, Send, X } from "lucide-react";

import IconTile from "@/components/ui/icon-tile";

type Props = {
  label: string;
  link: string;
};

// ผูกกับลิงก์ : ถ้าผู้ดูแลเปลี่ยนลิงก์กลุ่ม จะกลับมาเตือนใหม่
const joinedKey = (link: string) => `vams-telegram-joined:${link}`;
const seenKey = (link: string) => `vams-telegram-seen:${link}`;

/** ปุ่มเล็กบนแบนเนอร์ + ป้ายเด้งมุมจอ (ครั้งเดียวต่อการเปิดเบราว์เซอร์) + หน้าต่างสแกน QR */
export default function TelegramJoin({ label, link }: Props) {
  const [toast, setToast] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      if (localStorage.getItem(joinedKey(link)) || sessionStorage.getItem(seenKey(link))) return;
      sessionStorage.setItem(seenKey(link), "1");
      setToast(true);
    }, 1500);
    return () => clearTimeout(id);
  }, [link]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function showQr() {
    setToast(false);
    setOpen(true);
  }

  function markJoined() {
    localStorage.setItem(joinedKey(link), "1");
    setToast(false);
    setOpen(false);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={showQr}
        className="flex items-center gap-2 rounded-lg border border-white/40 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/25"
      >
        <Send className="h-4 w-4" strokeWidth={2.25} />
        กลุ่มแจ้งเตือน Telegram
      </button>

      {toast &&
        createPortal(
          <div
            role="status"
            className="toast-in group fixed inset-x-3 bottom-3 z-40 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl sm:left-auto sm:right-5 sm:bottom-5 sm:w-88 print:hidden"
          >
            <div className="flex items-start gap-3 p-3.5">
              <IconTile icon={Send} tone="blue" className="toast-bob h-12 w-12 rounded-2xl" iconClassName="h-6 w-6" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-foreground">รับแจ้งเตือน PM ผ่าน Telegram</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">กลุ่ม {label}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={showQr} className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover">
                    สแกนเข้ากลุ่ม
                  </button>
                  <button type="button" onClick={markJoined} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">
                    เข้าร่วมแล้ว
                  </button>
                </div>
              </div>
              <button type="button" onClick={() => setToast(false)} aria-label="ปิด" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground">
                <X className="h-4 w-4" strokeWidth={2.25} />
              </button>
            </div>
            {/* แถบนับเวลา : หมดแล้วป้ายปิดเอง (ชี้เมาส์ค้างไว้จะหยุดนับ) */}
            <span
              aria-hidden
              onAnimationEnd={() => setToast(false)}
              className="toast-timer block h-1 bg-linear-to-r from-[#0b6fcc] via-[#22d3ee] to-[#ffc83d] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]"
            />
          </div>,
          document.body
        )}

      {open &&
        createPortal(
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm print:hidden" onClick={() => setOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="เข้าร่วมกลุ่มแจ้งเตือน Telegram"
              onClick={(e) => e.stopPropagation()}
              className="toast-in max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-surface shadow-2xl"
            >
              <div className="relative bg-linear-to-br from-[#02103a] via-[#083a8f] to-[#0b78d0] px-5 pb-14 pt-5 text-center text-white">
                <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="ปิด" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/15 hover:text-white">
                  <X className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <BellRing className="mx-auto h-8 w-8 text-[#ffc83d]" strokeWidth={2.25} />
                <h3 className="mt-2 text-base font-extrabold">เข้าร่วมกลุ่มแจ้งเตือน Telegram</h3>
                <p className="mt-0.5 text-xs font-semibold text-cyan-200">{label}</p>
              </div>

              <div className="px-5 pb-5 text-center">
                <div className="relative mx-auto -mt-10 w-fit rounded-2xl bg-white p-3.5 shadow-xl">
                  <QRCodeSVG value={link} size={208} />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">ใช้กล้องมือถือสแกน แล้วกด Join เพื่อรับแจ้งเตือน PM ค้างกำหนด</p>

                <div className="mt-4 flex gap-2">
                  <a href={link} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover">
                    <Send className="h-3.5 w-3.5" strokeWidth={2.25} />
                    เปิดในแอป Telegram
                  </a>
                  <button type="button" onClick={handleCopy} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted">
                    {copied ? <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.25} /> : <Copy className="h-3.5 w-3.5" strokeWidth={2.25} />}
                    {copied ? "คัดลอกแล้ว" : "คัดลอกลิงก์"}
                  </button>
                </div>

                <button type="button" onClick={markJoined} className="mt-3 text-xs font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                  เข้าร่วมแล้ว ไม่ต้องเด้งเตือนอีก
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
