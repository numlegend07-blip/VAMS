import { NextResponse, type NextRequest } from "next/server";

import { ENTRY_COOKIE } from "@/lib/auth";

// ปุ่ม "เข้าสู่ระบบ" ในหน้าแรกมาทางนี้ : จดว่าผ่านหน้าแรกแล้ว จากนั้นส่งต่อเข้าเว็บ
// (ถ้ายังไม่ล็อกอิน proxy จะพาไปหน้าล็อกอินต่อเอง)
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/valves", request.url));
  // ไม่ใส่อายุ = คุกกี้ชั่วคราว ปิดเบราว์เซอร์แล้วหาย ครั้งหน้าต้องเริ่มที่หน้าแรกใหม่
  res.cookies.set(ENTRY_COOKIE, "1", { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return res;
}
