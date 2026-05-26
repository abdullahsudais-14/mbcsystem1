import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// This route runs server-side only — safe to use the service_role key here.
// The service_role key must NEVER be exposed to the browser.
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function POST(request: Request) {
  try {
    const {
      phone,
      password,
      fullName,
      email,          // optional — falls back to phone-based internal email
      role,           // "employee" | "admin" | "supervisor" | "accountant"
      tenantId,
      employeeId,     // if linking to an employees row
    } = await request.json();

    if (!phone || !password || !fullName || !role || !tenantId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = getAdminClient();

    // Use a real email if provided; otherwise derive one from phone so auth works
    const authEmail = email?.trim() || `${phone.replace(/\D/g, "")}@buildcore.internal`;

    // Check for existing phone in this tenant
    const { data: existingByPhone } = await supabase
      .from("profiles")
      .select("id")
      .eq("phone", phone)
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (existingByPhone) {
      return NextResponse.json({ error: "A user with this phone number already exists in your company." }, { status: 409 });
    }

    // Check for existing email across all tenants (auth.users has a global unique constraint on email)
    const { data: existingByEmail } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", authEmail)
      .maybeSingle();

    if (existingByEmail) {
      return NextResponse.json({ error: "An account with this email address already exists. Each email can only be registered once." }, { status: 409 });
    }

    // Create Supabase Auth user (email_confirm bypassed — admin-created accounts are pre-confirmed)
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: authEmail,
      password,
      phone: phone.replace(/\D/g, ""),
      email_confirm: true,
      phone_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (authError || !authData.user) {
      // Surface duplicate-email constraint as a user-friendly message
      const msg = authError?.message ?? "";
      if (msg.includes("duplicate") || msg.includes("already exists") || msg.includes("unique constraint")) {
        return NextResponse.json(
          { error: "An account with this email or phone already exists. Use a different contact or reset the existing account's password." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: msg || "Failed to create auth user" }, { status: 400 });
    }

    const userId = authData.user.id;

    // Upsert profile
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      email: authEmail,
      phone,
      role,
      tenant_id: tenantId,
      employee_id: employeeId || null,
      is_active: true,
    });

    if (profileError) {
      // Roll back auth user if profile creation fails
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    // Link the employees row to this profile
    if (employeeId) {
      await supabase
        .from("employees")
        .update({ profile_id: userId })
        .eq("id", employeeId);
    }

    return NextResponse.json({ userId, email: authEmail });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
