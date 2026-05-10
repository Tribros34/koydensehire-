-- ============================================================
-- Köyden Şehre — Database Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- --------------------------------------------------------
-- TABLES
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS farmers (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name           TEXT NOT NULL,
  phone_number        TEXT NOT NULL,
  city                TEXT,
  district            TEXT,
  village             TEXT,
  address_description TEXT,
  bio                 TEXT,
  status              TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id   UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  price       NUMERIC,
  unit        TEXT CHECK (unit IN ('kg', 'liter', 'piece', 'bundle', 'box', 'crate')),
  category    TEXT,
  image_urls  TEXT[] NOT NULL DEFAULT '{}',
  status      TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'inactive')),
  city        TEXT,
  district    TEXT,
  village     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- INDEXES
-- --------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_farmers_status       ON farmers(status);
CREATE INDEX IF NOT EXISTS idx_listings_farmer_id   ON listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_listings_status      ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_category    ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_created_at  ON listings(created_at DESC);

-- --------------------------------------------------------
-- updated_at TRIGGER
-- --------------------------------------------------------

CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_farmers_updated_at
  BEFORE UPDATE ON farmers
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- --------------------------------------------------------
-- HELPER FUNCTIONS (used in RLS)
-- --------------------------------------------------------

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM admins WHERE id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_approved_farmer()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM farmers WHERE id = auth.uid() AND status = 'approved'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- --------------------------------------------------------
-- ROW LEVEL SECURITY
-- --------------------------------------------------------

ALTER TABLE farmers  ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins   ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- --------- FARMERS policies ---------

-- Anyone can apply (register) as a farmer
CREATE POLICY "farmers_insert_own"
  ON farmers FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Farmer can read own profile (regardless of status)
CREATE POLICY "farmers_select_own"
  ON farmers FOR SELECT
  USING (auth.uid() = id);

-- Public can read approved farmers (for profile pages)
CREATE POLICY "farmers_select_approved_public"
  ON farmers FOR SELECT
  USING (status = 'approved');

-- Farmer can update own profile
CREATE POLICY "farmers_update_own"
  ON farmers FOR UPDATE
  USING (auth.uid() = id);

-- Admins can do everything on farmers
CREATE POLICY "farmers_admin_all"
  ON farmers FOR ALL
  USING (is_admin());

-- --------- ADMINS policies ---------

-- Admin can read own record (used to verify admin identity)
CREATE POLICY "admins_select_own"
  ON admins FOR SELECT
  USING (auth.uid() = id);

-- --------- LISTINGS policies ---------

-- Public can view active listings from approved farmers
CREATE POLICY "listings_select_public"
  ON listings FOR SELECT
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM farmers
      WHERE farmers.id = listings.farmer_id
        AND farmers.status = 'approved'
    )
  );

-- Farmer can view their own listings (all statuses)
CREATE POLICY "listings_select_own_farmer"
  ON listings FOR SELECT
  USING (auth.uid() = farmer_id);

-- Approved farmer can insert listings for themselves
CREATE POLICY "listings_insert_approved_farmer"
  ON listings FOR INSERT
  WITH CHECK (
    auth.uid() = farmer_id
    AND is_approved_farmer()
  );

-- Approved farmer can update own listings
CREATE POLICY "listings_update_own_farmer"
  ON listings FOR UPDATE
  USING (
    auth.uid() = farmer_id
    AND is_approved_farmer()
  );

-- Approved farmer can delete own listings
CREATE POLICY "listings_delete_own_farmer"
  ON listings FOR DELETE
  USING (
    auth.uid() = farmer_id
    AND is_approved_farmer()
  );

-- Admins can do everything on listings
CREATE POLICY "listings_admin_all"
  ON listings FOR ALL
  USING (is_admin());

-- --------------------------------------------------------
-- STORAGE BUCKET
-- Run these in the Supabase dashboard > Storage, or via SQL:
-- --------------------------------------------------------

-- 1. Create bucket (do this in the Storage UI or via the following):
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('listing-images', 'listing-images', true)
-- ON CONFLICT (id) DO NOTHING;

-- 2. Storage RLS policies (run after bucket is created):

-- Public read
-- CREATE POLICY "storage_public_read"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'listing-images');

-- Approved farmer upload to own folder
-- CREATE POLICY "storage_farmer_upload"
--   ON storage.objects FOR INSERT
--   WITH CHECK (
--     bucket_id = 'listing-images'
--     AND auth.uid()::text = (storage.foldername(name))[1]
--     AND is_approved_farmer()
--   );

-- Farmer can delete own files
-- CREATE POLICY "storage_farmer_delete"
--   ON storage.objects FOR DELETE
--   USING (
--     bucket_id = 'listing-images'
--     AND auth.uid()::text = (storage.foldername(name))[1]
--   );

-- --------------------------------------------------------
-- HOW TO CREATE THE FIRST ADMIN
-- 1. Create the user in Supabase Dashboard → Auth → Users
-- 2. Copy the new user UUID
-- 3. Run:
--    INSERT INTO admins (id, full_name)
--    VALUES ('<paste-uuid-here>', 'Admin Adı');
-- --------------------------------------------------------
