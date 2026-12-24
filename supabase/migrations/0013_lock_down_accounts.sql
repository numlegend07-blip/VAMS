-- ปิดช่องทางที่ผู้ใช้แก้สิทธิ์หรือยุ่งข้อมูลนอกสาขาตัวเองได้
-- รันไฟล์นี้ทั้งหมดใน Supabase Dashboard > SQL Editor

-- 1. profiles : เดิมผู้ใช้แก้แถวของตัวเองได้ทุกคอลัมน์ รวมถึง role และ branch_id
--    (เปลี่ยนตัวเองเป็นผู้ดูแลเขตหรือย้ายสาขาได้) หน้าเว็บไม่ได้ใช้สิทธิ์นี้เลย
drop policy if exists "profiles_update_own" on profiles;

-- 2. profiles : การเพิ่ม/แก้/ลบบัญชีทำผ่าน Dashboard หรือสคริปต์ (service role) เท่านั้น
--    ไม่จำเป็นต้องให้บัญชี region_admin ทุกคนแก้สิทธิ์คนอื่นจากเบราว์เซอร์ได้
drop policy if exists "profiles_admin_manage" on profiles;

-- 3. รูปภาพ : เดิมบัญชีใดก็เขียนทับหรือลบรูปของสาขาอื่นได้ หน้าเว็บใช้แค่อัปโหลดรูปใหม่
drop policy if exists "valve_images_authenticated_update" on storage.objects;
drop policy if exists "valve_images_authenticated_delete" on storage.objects;

-- ตรวจผล : ต้องเหลือเฉพาะ profiles_select_own, profiles_select_admin
--          และของรูปภาพเหลือ public_read กับ authenticated_write
select tablename, policyname, cmd from pg_policies
where tablename = 'profiles' or policyname like 'valve_images%'
order by tablename, policyname;
