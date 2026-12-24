"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, LogOut } from "lucide-react";

import { clearEntryCookie } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH, passwordProblem } from "@/lib/password";
import { createClient } from "@/lib/supabase/client";

type Props = {
  email: string;
  /** ยังใช้รหัสตั้งต้นอยู่ : ต้องเปลี่ยนก่อนจึงเข้าใช้งานได้ */
  required: boolean;
};

export default function ChangePasswordForm({ email, required }: Props) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const employeeCode = email.split("@")[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const problem =
      !current || !next || !repeat
        ? "กรุณากรอกให้ครบทุกช่อง"
        : next !== repeat
          ? "รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน"
          : passwordProblem(next, current, employeeCode);
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "เปลี่ยนรหัสผ่านไม่สำเร็จ");
        setSubmitting(false);
        return;
      }

      // ออกจากระบบทุกเครื่อง (เผื่อมีคนอื่นเคยเข้าบัญชีนี้ค้างไว้) แล้วเข้าใหม่ด้วยรหัสใหม่
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "global" });
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: next });
      window.location.assign(signInError ? "/login" : "/valves");
    } catch {
      setError("เชื่อมต่อไม่ได้ กรุณาลองใหม่");
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await createClient().auth.signOut();
    clearEntryCookie();
    window.location.assign("/welcome");
  }

  return (
    <>
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-[#1d8be8] to-[#0b4fa8] text-white ring-4 ring-white/20">
          <KeyRound className="h-7 w-7" strokeWidth={2.25} />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-white">{required ? "ตั้งรหัสผ่านใหม่" : "เปลี่ยนรหัสผ่าน"}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-white/75">
          {required
            ? "เพื่อไม่ให้คนอื่นใช้รหัสพนักงานเข้าบัญชีของคุณ กรุณาตั้งรหัสผ่านใหม่ก่อนเข้าใช้งาน"
            : `บัญชีรหัสพนักงาน ${employeeCode}`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <Field label="รหัสผ่านปัจจุบัน" value={current} onChange={setCurrent} autoComplete="current-password" />
        <Field label="รหัสผ่านใหม่" value={next} onChange={setNext} autoComplete="new-password" />
        <Field label="รหัสผ่านใหม่อีกครั้ง" value={repeat} onChange={setRepeat} autoComplete="new-password" />
        <p className="text-[11px] leading-relaxed text-white/55">
          อย่างน้อย {MIN_PASSWORD_LENGTH} ตัวอักษร ห้ามมีรหัสพนักงานอยู่ข้างใน และอย่าใช้รหัสร่วมกับคนอื่น
        </p>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/15 px-3 py-2.5 text-center text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-primary-hover disabled:opacity-70"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" strokeWidth={2.5} />}
          บันทึกรหัสผ่านใหม่
        </button>
      </form>

      <div className="mt-5 flex justify-center">
        {required ? (
          <button type="button" onClick={handleLogout} className={footerLink}>
            <LogOut className="h-3.5 w-3.5" />
            ออกจากระบบ
          </button>
        ) : (
          <Link href="/valves" className={footerLink}>
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับเข้าระบบ
          </Link>
        )}
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-white/70">{label}</span>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full rounded-lg border border-white/15 bg-white/8 px-4 py-3 text-sm text-white outline-none focus:border-primary focus:bg-primary/12 focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

const footerLink = "flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white";
