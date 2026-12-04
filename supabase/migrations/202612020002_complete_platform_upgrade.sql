-- INFOVERSE Complete Platform Upgrade Migration
-- Adds atomic INF-*-YYYY-000001 sequences & triggers, Direct UPI payment schema,
-- UPI Merchant Config, Refund Requests, Family Members, KYC Submissions,
-- Saved Quotes, and Authorized Policy Service Requests.
-- NO Razorpay or Stripe dependencies.

-- 1. Atomic PostgreSQL Sequences for INFOVERSE Internal IDs
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_cus START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_pol START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_app START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_clm START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_pay START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_sup START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_inf_ref START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.next_infoverse_id(prefix TEXT, seq_name TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seq_val BIGINT;
  yr TEXT;
BEGIN
  seq_val := nextval(seq_name::regclass);
  yr := to_char(CURRENT_DATE, 'YYYY');
  RETURN 'INF-' || prefix || '-' || yr || '-' || lpad(seq_val::text, 6, '0');
END;
$$;

-- 2. Extend existing status enums safely (idempotent)
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'INITIATED';
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'AWAITING_PAYMENT';
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'VERIFICATION_PENDING';
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'VERIFIED';
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'REJECTED';

ALTER TYPE public.application_status ADD VALUE IF NOT EXISTS 'DOCUMENTS_PENDING';
ALTER TYPE public.application_status ADD VALUE IF NOT EXISTS 'KYC_PENDING';
ALTER TYPE public.application_status ADD VALUE IF NOT EXISTS 'APPROVED';
ALTER TYPE public.application_status ADD VALUE IF NOT EXISTS 'PAYMENT_COMPLETED';
ALTER TYPE public.application_status ADD VALUE IF NOT EXISTS 'POLICY_ISSUED';

ALTER TYPE public.claim_status ADD VALUE IF NOT EXISTS 'DOCUMENT_VERIFICATION';
ALTER TYPE public.claim_status ADD VALUE IF NOT EXISTS 'INSURER_PROCESSING';

ALTER TYPE public.user_policy_status ADD VALUE IF NOT EXISTS 'UNDER_REVIEW';

-- 3. Add Internal Infoverse ID columns & triggers
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS customer_id TEXT UNIQUE;

UPDATE public.profiles
SET customer_id = public.next_infoverse_id('CUS', 'public.seq_inf_cus')
WHERE customer_id IS NULL;

CREATE OR REPLACE FUNCTION public.trg_assign_customer_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.customer_id IS NULL OR NEW.customer_id = '' THEN
    NEW.customer_id := public.next_infoverse_id('CUS', 'public.seq_inf_cus');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_customer_id_before_insert ON public.profiles;
CREATE TRIGGER assign_customer_id_before_insert
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_customer_id();

ALTER TABLE public.user_policies
  ADD COLUMN IF NOT EXISTS infoverse_policy_id TEXT UNIQUE;

UPDATE public.user_policies
SET infoverse_policy_id = public.next_infoverse_id('POL', 'public.seq_inf_pol')
WHERE infoverse_policy_id IS NULL;

CREATE OR REPLACE FUNCTION public.trg_assign_policy_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.infoverse_policy_id IS NULL OR NEW.infoverse_policy_id = '' THEN
    NEW.infoverse_policy_id := public.next_infoverse_id('POL', 'public.seq_inf_pol');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_policy_id_before_insert ON public.user_policies;
CREATE TRIGGER assign_policy_id_before_insert
BEFORE INSERT ON public.user_policies
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_policy_id();

CREATE OR REPLACE FUNCTION public.trg_assign_application_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.application_number IS NULL OR NEW.application_number = '' OR NEW.application_number LIKE 'APP-%' THEN
    NEW.application_number := public.next_infoverse_id('APP', 'public.seq_inf_app');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_application_id_before_insert ON public.policy_applications;
CREATE TRIGGER assign_application_id_before_insert
BEFORE INSERT ON public.policy_applications
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_application_id();

CREATE OR REPLACE FUNCTION public.trg_assign_claim_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claim_number IS NULL OR NEW.claim_number = '' OR NEW.claim_number LIKE 'CLM-%' THEN
    NEW.claim_number := public.next_infoverse_id('CLM', 'public.seq_inf_clm');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_claim_id_before_insert ON public.claims;
CREATE TRIGGER assign_claim_id_before_insert
BEFORE INSERT ON public.claims
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_claim_id();

CREATE OR REPLACE FUNCTION public.trg_assign_support_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' OR NEW.ticket_number LIKE 'TKT-%' THEN
    NEW.ticket_number := public.next_infoverse_id('SUP', 'public.seq_inf_sup');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_support_id_before_insert ON public.support_tickets;
CREATE TRIGGER assign_support_id_before_insert
BEFORE INSERT ON public.support_tickets
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_support_id();

-- 4. Direct UPI Payment columns & triggers
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS payment_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS upi_app TEXT,
  ADD COLUMN IF NOT EXISTS payer_upi_id TEXT,
  ADD COLUMN IF NOT EXISTS utr_number TEXT,
  ADD COLUMN IF NOT EXISTS upi_intent_uri TEXT,
  ADD COLUMN IF NOT EXISTS receipt_document_id UUID,
  ADD COLUMN IF NOT EXISTS base_premium_inr NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS gst_inr NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verification_notes TEXT,
  ADD COLUMN IF NOT EXISTS bank_verification_status TEXT NOT NULL DEFAULT 'NOT_CONFIGURED';

UPDATE public.payments
SET payment_code = public.next_infoverse_id('PAY', 'public.seq_inf_pay')
WHERE payment_code IS NULL;

CREATE OR REPLACE FUNCTION public.trg_assign_payment_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.payment_code IS NULL OR NEW.payment_code = '' THEN
    NEW.payment_code := public.next_infoverse_id('PAY', 'public.seq_inf_pay');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_payment_id_before_insert ON public.payments;
CREATE TRIGGER assign_payment_id_before_insert
BEFORE INSERT ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_payment_id();

-- 5. UPI Merchant Configuration (Singleton, no bank secrets stored here)
CREATE TABLE IF NOT EXISTS public.upi_merchant_configs (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  merchant_upi_id TEXT NOT NULL DEFAULT 'configure-merchant@upi',
  merchant_display_name TEXT NOT NULL DEFAULT 'INFOVERSE Insurance (Configure Merchant UPI)',
  merchant_qr_url TEXT,
  supported_apps JSONB NOT NULL DEFAULT '["Google Pay","PhonePe","Paytm","BHIM UPI"]'::jsonb,
  payment_instructions TEXT NOT NULL DEFAULT 'Scan the transaction-specific UPI QR code or open your UPI app, complete the transfer, and submit your 12-digit UTR number for verification.',
  bank_verification_enabled BOOLEAN NOT NULL DEFAULT false,
  bank_api_provider TEXT,
  is_placeholder BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.upi_merchant_configs (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.upi_merchant_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read merchant UPI display config" ON public.upi_merchant_configs;
CREATE POLICY "Public can read merchant UPI display config"
  ON public.upi_merchant_configs FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can update merchant UPI config" ON public.upi_merchant_configs;
CREATE POLICY "Admins can update merchant UPI config"
  ON public.upi_merchant_configs FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN'));

-- 6. Refund Requests Workflow
CREATE TABLE IF NOT EXISTS public.refund_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_code TEXT UNIQUE,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_inr NUMERIC(12,2) NOT NULL CHECK (amount_inr > 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','UNDER_REVIEW','APPROVED','REJECTED','PROCESSED')),
  reviewed_by UUID REFERENCES public.profiles(id),
  review_notes TEXT,
  refund_utr TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.trg_assign_refund_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.refund_code IS NULL OR NEW.refund_code = '' THEN
    NEW.refund_code := public.next_infoverse_id('REF', 'public.seq_inf_ref');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_refund_id_before_insert ON public.refund_requests;
CREATE TRIGGER assign_refund_id_before_insert
BEFORE INSERT ON public.refund_requests
FOR EACH ROW EXECUTE FUNCTION public.trg_assign_refund_id();

ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own refund requests" ON public.refund_requests;
CREATE POLICY "Users manage own refund requests"
  ON public.refund_requests FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')));

DROP POLICY IF EXISTS "Users can create own refund requests" ON public.refund_requests;
CREATE POLICY "Users can create own refund requests"
  ON public.refund_requests FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can update refund requests" ON public.refund_requests;
CREATE POLICY "Admins can update refund requests"
  ON public.refund_requests FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN'));

-- 7. Customer Dashboard: Family Members & Nominees
CREATE TABLE IF NOT EXISTS public.family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT,
  is_nominee BOOLEAN NOT NULL DEFAULT false,
  nominee_share_pct INTEGER NOT NULL DEFAULT 0 CHECK (nominee_share_pct >= 0 AND nominee_share_pct <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own family members" ON public.family_members;
CREATE POLICY "Users manage own family members"
  ON public.family_members FOR ALL
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')))
  WITH CHECK (user_id = auth.uid());

-- 8. Customer Dashboard: KYC Submissions
CREATE TABLE IF NOT EXISTS public.kyc_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pan_masked TEXT NOT NULL,
  aadhaar_last4 TEXT,
  document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','UNDER_REVIEW','VERIFIED','REJECTED')),
  reviewer_notes TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own KYC" ON public.kyc_submissions;
CREATE POLICY "Users manage own KYC"
  ON public.kyc_submissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')));

DROP POLICY IF EXISTS "Users can submit KYC" ON public.kyc_submissions;
CREATE POLICY "Users can submit KYC"
  ON public.kyc_submissions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can review KYC" ON public.kyc_submissions;
CREATE POLICY "Admins can review KYC"
  ON public.kyc_submissions FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')));

-- 9. Saved Quotes from Premium Calculators
CREATE TABLE IF NOT EXISTS public.saved_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  inputs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimated_premium_inr NUMERIC(12,2) NOT NULL,
  assumptions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.saved_quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own saved quotes" ON public.saved_quotes;
CREATE POLICY "Users manage own saved quotes"
  ON public.saved_quotes FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 10. Authorized Policy Service Requests (Nominee, Details, Correction, Cancellation)
CREATE TABLE IF NOT EXISTS public.policy_service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_policy_id UUID NOT NULL REFERENCES public.user_policies(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('NOMINEE_UPDATE','PERSONAL_DETAILS','POLICY_CORRECTION','CANCELLATION')),
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED','UNDER_REVIEW','APPROVED','REJECTED')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.policy_service_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view and create own policy service requests" ON public.policy_service_requests;
CREATE POLICY "Users view and create own policy service requests"
  ON public.policy_service_requests FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')));

DROP POLICY IF EXISTS "Users insert own policy service requests" ON public.policy_service_requests;
CREATE POLICY "Users insert own policy service requests"
  ON public.policy_service_requests FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Staff update policy service requests" ON public.policy_service_requests;
CREATE POLICY "Staff update policy service requests"
  ON public.policy_service_requests FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMIN','SUPPORT_AGENT')));

-- 11. Explicit Table Grants for new tables
GRANT SELECT ON public.upi_merchant_configs TO anon, authenticated;
GRANT INSERT, UPDATE ON public.upi_merchant_configs TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.refund_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_members TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.kyc_submissions TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.saved_quotes TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.policy_service_requests TO authenticated;

-- 12. Ensure private storage buckets exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('policy-documents', 'policy-documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('claim-documents', 'claim-documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('identity-documents', 'identity-documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('payment-receipts', 'payment-receipts', false, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']),
  ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- 13. Realtime Publication for Refund Requests & KYC
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'refund_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.refund_requests;
  END IF;
END $$;
