-- Enterprise Inquiries table
-- Stores leads from companies interested in the Enterprise plan.

CREATE TABLE IF NOT EXISTS enterprise_inquiries (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name       TEXT NOT NULL,
  contact_person     TEXT NOT NULL,
  email              TEXT NOT NULL,
  phone              TEXT NOT NULL,
  team_size          TEXT NOT NULL,
  num_sites          TEXT NOT NULL,
  requirements       TEXT NOT NULL,
  estimated_budget   TEXT,
  preferred_timeline TEXT,
  status             TEXT NOT NULL DEFAULT 'new'
                     CHECK (status IN ('new', 'contacted', 'proposal_sent', 'closed_won', 'closed_lost')),
  notes              TEXT,
  assigned_to        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_enterprise_inquiry_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER enterprise_inquiries_updated_at
  BEFORE UPDATE ON enterprise_inquiries
  FOR EACH ROW EXECUTE FUNCTION update_enterprise_inquiry_timestamp();

-- Index for admin queries
CREATE INDEX idx_enterprise_inquiries_status  ON enterprise_inquiries(status);
CREATE INDEX idx_enterprise_inquiries_email   ON enterprise_inquiries(email);
CREATE INDEX idx_enterprise_inquiries_created ON enterprise_inquiries(created_at DESC);

-- Only super_admin role can read/update inquiries via RLS
ALTER TABLE enterprise_inquiries ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS (used by the API route with service key)
-- Regular authenticated users cannot access this table directly
CREATE POLICY "enterprise_inquiries_service_only"
  ON enterprise_inquiries FOR ALL
  USING (false);
