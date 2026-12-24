// กติกาตั้งรหัสผ่านใหม่ ใช้ร่วมกันทั้งหน้าเว็บและ API (API เป็นตัวตัดสินจริง)
export const MIN_PASSWORD_LENGTH = 8;

const TOO_COMMON = new Set(["12345678", "123456789", "1234567890", "87654321", "password", "qwertyui"]);

/** คืนข้อความบอกเหตุผลถ้ารหัสใหม่ใช้ไม่ได้ หรือ null ถ้าผ่าน */
export function passwordProblem(next: string, current: string, employeeCode: string): string | null {
  if (next !== next.trim()) return "รหัสผ่านต้องไม่ขึ้นต้นหรือลงท้ายด้วยช่องว่าง";
  if (next.length < MIN_PASSWORD_LENGTH) return `รหัสผ่านใหม่ต้องยาวอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`;
  if (new TextEncoder().encode(next).length > 72) return "รหัสผ่านยาวเกินไป";
  if (next === current.trim()) return "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม";
  if (employeeCode && next.includes(employeeCode)) return "รหัสผ่านใหม่ต้องไม่มีรหัสพนักงานอยู่ข้างใน";
  if (/^(.)\1+$/.test(next) || TOO_COMMON.has(next.toLowerCase())) return "รหัสผ่านนี้เดาง่ายเกินไป";
  return null;
}
