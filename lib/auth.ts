// ผู้ดูแลระบบ VAMS — นายปภินวิชย์ แตงหอม รหัสพนักงาน 17816 กปภ.ข.10
// เฉพาะบัญชีนี้เท่านั้นที่จัดการหน้า "ตั้งค่า" (Telegram alerts) ได้ แม้บัญชี region_admin คนอื่นก็เข้าไม่ได้
export const SUPER_ADMIN_EMPLOYEE_CODE = "17816";

export function isSuperAdmin(employeeCode: string | null | undefined) {
  return employeeCode === SUPER_ADMIN_EMPLOYEE_CODE;
}

/** คุกกี้ชั่วคราว (หายเมื่อปิดเบราว์เซอร์) บอกว่าผ่านหน้าแรกแล้ว : ไม่มีคุกกี้นี้ = ต้องเริ่มที่หน้าแรกเสมอ */
export const ENTRY_COOKIE = "vams_entered";

/** ล้างคุกกี้ผ่านหน้าแรก (เรียกตอนออกจากระบบ) เพื่อให้เข้าครั้งหน้าเริ่มที่หน้าแรก */
export const clearEntryCookie = () => {
  document.cookie = `${ENTRY_COOKIE}=; path=/; max-age=0`;
};
