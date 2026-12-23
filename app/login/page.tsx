import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import HeroScene from "@/components/welcome/hero-scene";
import LoginForm from "./login-form";

export const metadata = { title: "เข้าสู่ระบบ · VAMS" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden [contain:paint] bg-[#06348c] p-4">
      {/* ภาพเดียวกับหน้าแรกเป็นฉากหลัง หรี่แสงลงให้การ์ดเด่น */}
      <HeroScene />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#02123f]/30" />

      <div className="relative w-full max-w-md">
        <div className="relative rounded-3xl border border-white/25 bg-[#0a2a5c]/86 p-8 shadow-[0_30px_90px_rgb(4_30_80/0.55),inset_0_1px_0_rgb(255_255_255/0.25)] backdrop-blur-2xl sm:p-10">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/pwa-logo.jpg"
              alt=""
              width={96}
              height={96}
              className="rounded-full ring-4 ring-white/25"
              priority
            />
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white">VAMS</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-white/75">
              ระบบบริหารจัดการ Control Valve
              <br />
              การประปาส่วนภูมิภาค เขต 10
            </p>
          </div>

          <LoginForm />
        </div>

        <Link
          href="/welcome"
          className="relative mx-auto mt-5 flex w-fit items-center gap-1.5 rounded-full bg-[#0a2a5c]/70 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md transition hover:bg-[#0a2a5c]/90"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          กลับหน้าแรก
        </Link>
      </div>
    </main>
  );
}
