-- ============================================================================
-- members.sql
-- ตารางสมาชิก public.members + RLS + Trigger บันทึกอัตโนมัติจาก auth.users
-- วิธีใช้: คัดลอกไปรันทีละส่วน (ส่วนที่ 1 -> ส่วนที่ 2 -> ส่วนที่ 3) ใน Supabase SQL Editor
-- หมายเหตุ: ห้ามรันทั้งไฟล์พร้อมกันในครั้งเดียว ให้รันส่วนที่ 1 ตรวจของเดิมก่อนเสมอ
-- ============================================================================


-- ============================================================================
-- ส่วนที่ 1: ตรวจสอบของเดิมก่อนติดตั้ง (Read-Only)
-- วิธีใช้: ไฮไลต์เฉพาะส่วนที่ 1 แล้วกด Run
-- หากพบว่ามีตาราง public.members หรือ Trigger ที่ทำงานกับ members อยู่แล้ว "ให้หยุดก่อนแก้ไข"
-- ============================================================================

-- 1.1 ตรวจว่ามีตาราง public.members หรือตารางเดิม (profiles, projects) อยู่หรือไม่
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('members', 'profiles', 'projects')
ORDER BY table_name;

-- 1.2 ตรวจ Trigger ที่ผูกอยู่บน auth.users ทั้งหมด
SELECT
    t.tgname AS trigger_name,
    n.nspname AS function_schema,
    p.proname AS function_name,
    pg_catalog.pg_get_triggerdef(t.oid) AS trigger_definition
FROM pg_catalog.pg_trigger t
JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
JOIN pg_catalog.pg_namespace cn ON cn.oid = c.relnamespace
JOIN pg_catalog.pg_proc p ON p.oid = t.tgfoid
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE cn.nspname = 'auth'
  AND c.relname = 'users'
  AND NOT t.tgisinternal
ORDER BY t.tgname;

-- 1.3 ตรวจว่ามี schema private หรือฟังก์ชัน handle_new_member เดิมหรือไม่
SELECT
    n.nspname AS schema_name,
    p.proname AS function_name
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'private'
   OR p.proname LIKE '%member%';


-- ============================================================================
-- ส่วนที่ 2: ติดตั้งตาราง RLS ฟังก์ชัน และ Trigger (อยู่ใน Transaction)
-- เงื่อนไข: รันเฉพาะเมื่อส่วนที่ 1 ไม่พบ public.members และไม่มี Trigger ซ้ำซ้อน
-- วิธีใช้: ไฮไลต์ตั้งแต่ BEGIN; ถึง COMMIT; แล้วกด Run
-- ============================================================================

BEGIN;

-- 2.1 สร้าง schema ส่วนตัวที่ไม่เปิดผ่าน Supabase Data API
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- 2.2 สร้างตาราง public.members (เก็บเฉพาะ full_name และ nickname; Auth จัดการ email/password)
CREATE TABLE public.members (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    nickname TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT members_full_name_length_chk CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 150),
    CONSTRAINT members_nickname_length_chk CHECK (char_length(btrim(nickname)) BETWEEN 1 AND 60)
);

-- 2.3 เปิดใช้งาน RLS และจำกัดสิทธิ์ระดับตาราง (ห้ามเว็บเขียนตารางโดยตรง)
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.members FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.members TO authenticated;

-- ให้ผู้ใช้ที่ล็อกอินแล้วอ่านได้เฉพาะแถวของตนเองเท่านั้น
CREATE POLICY "Members can select own row"
ON public.members
FOR SELECT
TO authenticated
USING ((select auth.uid()) = id);

-- 2.4 สร้างฟังก์ชัน Trigger แบบ SECURITY DEFINER ใน schema private (search_path ว่าง)
CREATE FUNCTION private.handle_new_member()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_full_name TEXT;
    v_nickname  TEXT;
BEGIN
    -- อ่านเฉพาะฟิลด์ที่อนุญาตจาก NEW.raw_user_meta_data (ไม่อ่านรหัสผ่านหรือฟิลด์กำหนดสิทธิ์)
    IF NEW.raw_user_meta_data IS NOT NULL
       AND pg_catalog.jsonb_typeof(NEW.raw_user_meta_data) = 'object' THEN
        v_full_name := NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'), '');
        v_nickname  := NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'nickname'), '');
    END IF;

    IF v_full_name IS NULL OR v_nickname IS NULL THEN
        RAISE EXCEPTION 'Missing required metadata: full_name and nickname are required';
    END IF;

    INSERT INTO public.members (id, full_name, nickname)
    VALUES (NEW.id, v_full_name, v_nickname);

    RETURN NEW;
END;
$$;

-- จำกัดสิทธิ์การเรียกใช้งานฟังก์ชันโดยตรง
REVOKE ALL ON FUNCTION private.handle_new_member() FROM PUBLIC, anon, authenticated;

-- 2.5 สร้าง Trigger หลัง INSERT บน auth.users
CREATE TRIGGER on_auth_user_created_member
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION private.handle_new_member();

COMMIT;


-- ============================================================================
-- ส่วนที่ 3: ตรวจสอบผลลัพธ์หลังติดตั้ง (Read-Only)
-- วิธีใช้: ไฮไลต์เฉพาะส่วนที่ 3 แล้วกด Run เพื่อยืนยันว่าทุกอย่างถูกต้อง
-- ============================================================================

-- 3.1 ตรวจโครงสร้างคอลัมน์ของ public.members
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'members'
ORDER BY ordinal_position;

-- 3.2 ตรวจสถานะ RLS ของ public.members (relrowsecurity ต้องเป็น true)
SELECT
    n.nspname AS schema_name,
    c.relname AS table_name,
    c.relrowsecurity AS rls_enabled
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname = 'members';

-- 3.3 ตรวจสิทธิ์และ Policy บน public.members (ต้องมีเฉพาะ authenticated ที่ SELECT ได้)
SELECT grantee, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name = 'members'
ORDER BY grantee, privilege_type;

SELECT policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'members';

-- 3.4 ตรวจฟังก์ชัน private.handle_new_member (prosecdef = true และ proconfig มี search_path=)
SELECT
    n.nspname AS schema_name,
    p.proname AS function_name,
    p.prosecdef AS is_security_definer,
    p.proconfig AS config
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'private'
  AND p.proname = 'handle_new_member';

-- 3.5 ตรวจ Trigger บน auth.users
SELECT
    t.tgname AS trigger_name,
    pg_catalog.pg_get_triggerdef(t.oid) AS trigger_definition
FROM pg_catalog.pg_trigger t
JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
JOIN pg_catalog.pg_namespace cn ON cn.oid = c.relnamespace
WHERE cn.nspname = 'auth'
  AND c.relname = 'users'
  AND t.tgname = 'on_auth_user_created_member';
