import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { ENTRY_COOKIE } from "@/lib/auth";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // refreshes the auth token cookie on every request
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/login";

  // หน้าแรกเปิดได้เสมอ (ทั้งก่อนและหลังล็อกอิน) และ /enter คือปุ่มที่ผ่านหน้าแรกเข้าเว็บ
  if (pathname === "/welcome" || pathname === "/enter") return supabaseResponse;

  // เข้าเว็บทุกครั้งต้องเริ่มที่หน้าแรก : ยังไม่ได้ผ่านหน้าแรกในรอบนี้ (ไม่มีคุกกี้) ให้กลับไปหน้าแรก
  if (!request.cookies.has(ENTRY_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/welcome";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!user && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // ยังใช้รหัสผ่านตั้งต้น (รหัสพนักงาน ซึ่งคนอื่นรู้ได้) : ต้องตั้งรหัสใหม่ก่อนใช้งาน
  if (user && user.app_metadata?.password_changed !== true && pathname !== "/change-password") {
    const url = request.nextUrl.clone();
    url.pathname = "/change-password";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (user && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/valves";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
