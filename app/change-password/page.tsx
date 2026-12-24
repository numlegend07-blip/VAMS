import { redirect } from "next/navigation";

import HeroScene from "@/components/welcome/hero-scene";
import { createClient } from "@/lib/supabase/server";
import ChangePasswordForm from "./change-password-form";

export const metadata = { title: "ตั้งรหัสผ่านใหม่ · VAMS" };

export default async function ChangePasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden [contain:paint] bg-[#06348c] p-4">
      <HeroScene />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#02123f]/30" />

      <div className="relative w-full max-w-md rounded-3xl border border-white/25 bg-[#0a2a5c]/86 p-8 shadow-[0_30px_90px_rgb(4_30_80/0.55),inset_0_1px_0_rgb(255_255_255/0.25)] backdrop-blur-2xl sm:p-10">
        <ChangePasswordForm email={user.email} required={user.app_metadata?.password_changed !== true} />
      </div>
    </main>
  );
}
