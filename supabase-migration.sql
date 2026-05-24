-- ============================================================
-- ProdSnap Migration: Fixes from Audit
-- Run this in Supabase SQL Editor → New Query → Paste → Run
-- ============================================================

-- 1. Updated_at trigger for profiles
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 2. Auto-increment images_generated when a new generation is created
CREATE OR REPLACE FUNCTION increment_images_generated()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET images_generated = images_generated + 1
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_generation_created ON public.generations;
CREATE TRIGGER on_generation_created
  AFTER INSERT ON public.generations
  FOR EACH ROW EXECUTE FUNCTION increment_images_generated();

-- 3. Index for admin queries
CREATE INDEX IF NOT EXISTS idx_profiles_plan_tier ON public.profiles(plan_tier);

-- ============================================================
-- Verification queries
-- ============================================================
SELECT 'Triggers created:' AS info;
SELECT trigger_name, event_manipulation, action_timing
FROM information_schema.triggers
WHERE event_object_table IN ('profiles', 'generations');

SELECT 'Indexes:' AS info;
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'profiles' AND indexname = 'idx_profiles_plan_tier';
