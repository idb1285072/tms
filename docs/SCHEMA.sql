-- Master Cottage App — Supabase PostgreSQL Schema
-- Document Status: FROZEN (v1.0.0 — Single Source of Truth)
-- Jira Coverage: MC-214 (SCRUM-32) through MC-219 (SCRUM-37)
-- Note: Educational content packs live in the private GitHub repo (master-cottage-content), NOT in PostgreSQL.

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. BATCHES TABLE (MC-216 / SCRUM-34)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.batches (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. PROFILES TABLE (MC-215 / SCRUM-33)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  role            TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  batch_id        UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  device_id       TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'suspended')),
  expires_at      TIMESTAMPTZ,
  approved_by     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_approval_status ON public.profiles(approval_status);
CREATE INDEX IF NOT EXISTS idx_profiles_batch_id ON public.profiles(batch_id);
CREATE INDEX IF NOT EXISTS idx_profiles_device_id ON public.profiles(device_id);

-- ============================================================================
-- 3. STUDENT PROGRESS TABLE (MC-217 / SCRUM-35)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.student_progress (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pack_id         TEXT NOT NULL,
  subject         TEXT NOT NULL CHECK (subject IN ('ict', 'grammar', 'math', 'exam')),
  completed_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  best_score      NUMERIC(5,2) NOT NULL DEFAULT 0,
  attempts_count  INTEGER NOT NULL DEFAULT 0,
  last_synced_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, pack_id)
);

CREATE INDEX IF NOT EXISTS idx_student_progress_user_id ON public.student_progress(user_id);

-- ============================================================================
-- 4. SYNC QUEUE TABLE (MC-218 / SCRUM-36)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.sync_queue (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key  UUID NOT NULL UNIQUE,
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  device_id        TEXT NOT NULL,
  pack_id          TEXT NOT NULL,
  event_type       TEXT NOT NULL CHECK (event_type IN ('exam_attempt', 'drill_complete', 'lab_complete', 'hint_used')),
  payload          JSONB NOT NULL DEFAULT '{}'::jsonb,
  client_created_at TIMESTAMPTZ NOT NULL,
  synced_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sync_queue_user_id ON public.sync_queue(user_id);

-- ============================================================================
-- 5. HELPER FUNCTION FOR ROLE CHECKS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_teacher_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('teacher', 'admin')
      AND approval_status = 'approved'
  );
$$;

-- ============================================================================
-- 6. ROW-LEVEL SECURITY (RLS) POLICIES (MC-219 / SCRUM-37)
-- ============================================================================
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_queue ENABLE ROW LEVEL SECURITY;

-- Batches: Approved users can read active batches; teachers/admins manage all batches
CREATE POLICY "batches_read_approved"
  ON public.batches FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND approval_status = 'approved'
    )
    OR public.is_teacher_or_admin()
  );

CREATE POLICY "batches_manage_teacher"
  ON public.batches FOR ALL
  USING (public.is_teacher_or_admin())
  WITH CHECK (public.is_teacher_or_admin());

-- Profiles: Users read/insert own profile; teachers/admins read & update all profiles
CREATE POLICY "profiles_select_own_or_teacher"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_teacher_or_admin());

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid() AND role = 'student' AND approval_status = 'pending');

CREATE POLICY "profiles_update_teacher"
  ON public.profiles FOR UPDATE
  USING (public.is_teacher_or_admin())
  WITH CHECK (public.is_teacher_or_admin());

-- Student Progress: Approved students read/upsert own rows; teachers read all
CREATE POLICY "progress_select_own_or_teacher"
  ON public.student_progress FOR SELECT
  USING (user_id = auth.uid() OR public.is_teacher_or_admin());

CREATE POLICY "progress_write_own_approved"
  ON public.student_progress FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND approval_status = 'approved'
    )
  );

CREATE POLICY "progress_update_own_approved"
  ON public.student_progress FOR UPDATE
  USING (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND approval_status = 'approved'
    )
  );

-- Sync Queue: Approved students insert/read own queue items (device_id must match); teachers read all
CREATE POLICY "sync_queue_select_own_or_teacher"
  ON public.sync_queue FOR SELECT
  USING (user_id = auth.uid() OR public.is_teacher_or_admin());

CREATE POLICY "sync_queue_insert_own_approved_device"
  ON public.sync_queue FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.approval_status = 'approved'
        AND p.device_id = sync_queue.device_id
        AND (p.expires_at IS NULL OR p.expires_at > NOW())
    )
  );
