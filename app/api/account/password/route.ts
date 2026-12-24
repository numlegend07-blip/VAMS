import { NextRequest, NextResponse } from "next/server";
import { createClient as createPlainClient } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { passwordProblem } from "@/lib/password";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** เปลี่ยนรหัสผ่านของตัวเอง แล้วจดว่าเลิกใช้รหัสตั้งต้นแล้ว (app_metadata ผู้ใช้แก้เองไม่ได้) */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return fail("กรุณาเข้าสู่ระบบใหม่", 401);

  const { currentPassword, newPassword } = await req.json().catch(() => ({}));
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return fail("กรอกข้อมูลไม่ครบ");
  }

  const problem = passwordProblem(newPassword, currentPassword, user.email.split("@")[0]);
  if (problem) return fail(problem);

  // ยืนยันรหัสเดิมก่อน กันคนอื่นใช้เครื่องที่เปิดค้างไว้มาเปลี่ยนรหัส
  const verifier = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const typed = currentPassword.trim();
  // รหัสพนักงานสั้นกว่า 6 หลักถูกสร้างแบบเติม 0 ข้างหน้า (เหมือนหน้าเข้าสู่ระบบ)
  const candidates = typed.length < 6 ? [typed, typed.padStart(6, "0")] : [typed];
  let verified = false;
  for (const password of candidates) {
    const { error } = await verifier.auth.signInWithPassword({ email: user.email, password });
    if (error?.status === 429) return fail("มีการใช้งานพร้อมกันจำนวนมาก กรุณาลองใหม่ในอีกสักครู่", 429);
    if (!error) {
      verified = true;
      break;
    }
  }
  if (!verified) return fail("รหัสผ่านปัจจุบันไม่ถูกต้อง");

  const { error } = await createAdminClient().auth.admin.updateUserById(user.id, {
    password: newPassword,
    app_metadata: { password_changed: true },
  });
  if (error) return fail(`เปลี่ยนรหัสผ่านไม่สำเร็จ: ${error.message}`, 500);

  return NextResponse.json({ ok: true });
}
