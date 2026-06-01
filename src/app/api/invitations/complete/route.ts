/**
 * POST /api/invitations/complete
 *
 * Called after the employee successfully verifies their OTP and sets a
 * password.  This route (using the service-role key) creates / upserts
 * the profile row and links it to the employees record.
 *
 * Request body:
 *   { userId, employeeId, tenantId, fullName, email, phone, password }
 *
 * The caller must include the user's Supabase access token in
 * Authorization: Bearer <token>  so we can verify it before touching data.
 */

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function getAnonClient() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") ?? "";
    const bearerToken = authHeader.replace("Bearer ", "").trim();

    if (!bearerToken) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }

    const {
      userId,
      employeeId,
      tenantId,
      fullName,
      email,
      phone,
      password,
    } = await request.json();

    if (!userId || !employeeId || !tenantId || !fullName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Verify the bearer token is genuine and belongs to the claimed userId
    const anonClient = getAnonClient();
    const { data: { user: tokenUser }, error: tokenErr } = await anonClient.auth.getUser(bearerToken);
    if (tokenErr || !tokenUser || tokenUser.id !== userId) {
      return NextResponse.json({ error: "Invalid or mismatched session token" }, { status: 401 });
    }

    const supabase = getAdminClient();

    // Verify employee still belongs to tenant and is active
    const { data: emp, error: empErr } = await supabase
      .from("employees")
      .select("id, status, profile_id")
      .eq("id", employeeId)
      .eq("tenant_id", tenantId)
      .single();

    if (empErr || !emp) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    if (emp.profile_id) {
      return NextResponse.json(
        { error: "This employee already has a portal account. Go to Employee Login to sign in." },
        { status: 409 }
      );
    }

    // If a password was provided, update the auth user's password
    if (password && password.length >= 6) {
      const { error: pwErr } = await supabase.auth.admin.updateUserById(userId, { password });
      if (pwErr) {
        return NextResponse.json({ error: `Password update failed: ${pwErr.message}` }, { status: 400 });
      }
    }

    // Update auth user metadata
    await supabase.auth.admin.updateUserById(userId, {
      user_metadata: { full_name: fullName },
    });

    // Upsert profile
    const { error: profileErr } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      email: email || null,
      phone: phone || null,
      role: "employee",
      tenant_id: tenantId,
      employee_id: employeeId,
      is_active: true,
    });

    if (profileErr) {
      const msg = profileErr.message ?? "";
      if (msg.includes("duplicate") || msg.includes("unique constraint")) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please go to Employee Login and sign in instead." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // Link employee record → profile
    const { error: linkErr } = await supabase
      .from("employees")
      .update({ profile_id: userId })
      .eq("id", employeeId)
      .eq("tenant_id", tenantId);

    if (linkErr) {
      return NextResponse.json({ error: linkErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, userId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
