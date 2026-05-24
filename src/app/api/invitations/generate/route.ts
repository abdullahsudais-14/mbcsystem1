import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminSupabase } from "@supabase/supabase-js";

function encodeToken(payload: object): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

export async function POST(request: Request) {
  try {
    const { employeeId } = await request.json();

    if (!employeeId) {
      return NextResponse.json({ error: "employeeId is required" }, { status: 400 });
    }

    // Use the caller's session to verify they're an admin
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get caller's profile to know their tenant
    const { data: callerProfile } = await supabase
      .from("profiles")
      .select("role, tenant_id, is_active")
      .eq("id", user.id)
      .single();

    if (!callerProfile?.is_active || !["admin", "super_admin", "supervisor"].includes(callerProfile.role ?? "")) {
      return NextResponse.json({ error: "Unauthorized — admin access required" }, { status: 403 });
    }

    // Use admin client to fetch employee (bypasses RLS, no tenant mismatch risk)
    const adminUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const admin = createAdminSupabase(adminUrl, adminKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: emp, error } = await admin
      .from("employees")
      .select("id, full_name, email, phone, designation, status, tenant_id")
      .eq("id", employeeId)
      .single();

    if (error || !emp) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    // Ensure the admin belongs to the same tenant as the employee
    if (callerProfile.role !== "super_admin" && emp.tenant_id !== callerProfile.tenant_id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (emp.status !== "active") {
      return NextResponse.json({ error: "Only active employees can receive invitations" }, { status: 400 });
    }

    // Build a 7-day stateless token (OTP is the real security gate)
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1_000;
    const payload = {
      eid:           emp.id,
      tid:           emp.tenant_id,
      name:          emp.full_name,
      designation:   emp.designation ?? "",
      prefill_email: emp.email ?? "",
      prefill_phone: emp.phone ?? "",
      exp:           expiresAt,
    };

    const token = encodeToken(payload);
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (request.headers.get("origin") ?? "http://localhost:3000");

    const inviteUrl = `${baseUrl}/register/employee?token=${token}`;

    return NextResponse.json({
      inviteUrl,
      token,
      employeeName: emp.full_name,
      expiresAt: new Date(expiresAt).toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
