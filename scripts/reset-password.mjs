// รีเซ็ตรหัสผ่านกลับเป็นรหัสพนักงาน (กรณีลืมรหัส หรือมีคนอื่นตั้งรหัสแทนเจ้าของ)
// ใช้: node scripts/reset-password.mjs <รหัสพนักงาน>
// เจ้าของบัญชีจะถูกบังคับให้ตั้งรหัสใหม่ทันทีที่เข้าสู่ระบบ
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx), l.slice(idx + 1).trim()];
    })
);

const code = process.argv[2]?.trim();
if (!code) {
  console.error("ใช้งาน: node scripts/reset-password.mjs <รหัสพนักงาน>");
  process.exit(1);
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: profile, error } = await supabase.from("profiles").select("id").eq("employee_code", code).maybeSingle();
if (error || !profile) {
  console.error(error ? error.message : `ไม่พบรหัสพนักงาน ${code}`);
  process.exit(1);
}

const { error: updateError } = await supabase.auth.admin.updateUserById(profile.id, {
  password: code.padStart(6, "0"),
  app_metadata: { password_changed: false },
});
if (updateError) {
  console.error("รีเซ็ตไม่สำเร็จ:", updateError.message);
  process.exit(1);
}
console.log(`รีเซ็ตแล้ว : รหัสพนักงาน ${code}`);
