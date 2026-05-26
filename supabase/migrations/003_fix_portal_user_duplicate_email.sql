-- ============================================================
-- Migration 003: Fix create_portal_user — handle duplicate email
--
-- Problem: if the employee's email already exists in auth.users
-- (e.g. used by another account), Supabase throws:
--   "duplicate key value violates unique constraint users_email_partial_key"
--
-- Fix: catch the unique-email exception and retry the auth user
-- creation using phone-only (no email). This way login still works
-- via phone + password; the email field just stays blank.
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_portal_user(
  p_phone      TEXT,
  p_password   TEXT,
  p_full_name  TEXT,
  p_email      TEXT    DEFAULT NULL,
  p_role       TEXT    DEFAULT 'employee',
  p_tenant_id  UUID    DEFAULT NULL,
  p_employee_id UUID   DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id   UUID;
  v_profile   JSONB;
  v_result    JSONB;
  v_email     TEXT;
BEGIN
  -- Use the provided email, or build a unique placeholder
  v_email := COALESCE(NULLIF(TRIM(p_email), ''), NULL);

  -- ── Step 1: Create the auth user ──────────────────────────────
  -- Try with email first; if it already exists, fall back to phone-only.
  BEGIN
    v_user_id := (
      SELECT (raw_user_meta_data->>'user_id')::UUID
      FROM auth.users
      WHERE phone = p_phone
      LIMIT 1
    );

    IF v_user_id IS NULL THEN
      -- Attempt to create with email
      BEGIN
        INSERT INTO auth.users (
          id,
          instance_id,
          aud,
          role,
          phone,
          email,
          encrypted_password,
          raw_app_meta_data,
          raw_user_meta_data,
          created_at,
          updated_at,
          confirmation_token,
          email_confirmed_at,
          phone_confirmed_at,
          is_super_admin
        )
        VALUES (
          gen_random_uuid(),
          '00000000-0000-0000-0000-000000000000',
          'authenticated',
          'authenticated',
          p_phone,
          v_email,
          crypt(p_password, gen_salt('bf')),
          jsonb_build_object('provider', 'phone', 'providers', ARRAY['phone']),
          jsonb_build_object('full_name', p_full_name),
          now(),
          now(),
          '',
          CASE WHEN v_email IS NOT NULL THEN now() ELSE NULL END,
          now(),
          false
        )
        RETURNING id INTO v_user_id;
      EXCEPTION
        WHEN unique_violation THEN
          -- Email already taken — retry without email
          INSERT INTO auth.users (
            id,
            instance_id,
            aud,
            role,
            phone,
            email,
            encrypted_password,
            raw_app_meta_data,
            raw_user_meta_data,
            created_at,
            updated_at,
            confirmation_token,
            phone_confirmed_at,
            is_super_admin
          )
          VALUES (
            gen_random_uuid(),
            '00000000-0000-0000-0000-000000000000',
            'authenticated',
            'authenticated',
            p_phone,
            NULL,  -- ← no email to avoid duplicate
            crypt(p_password, gen_salt('bf')),
            jsonb_build_object('provider', 'phone', 'providers', ARRAY['phone']),
            jsonb_build_object('full_name', p_full_name),
            now(),
            now(),
            '',
            now(),
            false
          )
          RETURNING id INTO v_user_id;
      END;
    END IF;
  END;

  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Failed to create auth user');
  END IF;

  -- ── Step 2: Upsert the profile ────────────────────────────────
  INSERT INTO public.profiles (
    id,
    tenant_id,
    full_name,
    phone,
    email,
    role,
    employee_id,
    is_active,
    created_at,
    updated_at
  )
  VALUES (
    v_user_id,
    p_tenant_id,
    p_full_name,
    p_phone,
    v_email,
    COALESCE(p_role, 'employee'),
    p_employee_id,
    true,
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    tenant_id   = EXCLUDED.tenant_id,
    full_name   = EXCLUDED.full_name,
    phone       = EXCLUDED.phone,
    email       = EXCLUDED.email,
    role        = EXCLUDED.role,
    employee_id = EXCLUDED.employee_id,
    is_active   = true,
    updated_at  = now()
  RETURNING to_jsonb(profiles.*) INTO v_profile;

  -- ── Step 3: Link employee record ──────────────────────────────
  IF p_employee_id IS NOT NULL THEN
    UPDATE public.employees
    SET profile_id = v_user_id,
        updated_at = now()
    WHERE id = p_employee_id;
  END IF;

  RETURN jsonb_build_object(
    'user_id',    v_user_id,
    'profile',    v_profile
  );

EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('error', SQLERRM);
END;
$$;

-- Grant execute to authenticated users (admins call this from the client)
GRANT EXECUTE ON FUNCTION public.create_portal_user TO authenticated;
