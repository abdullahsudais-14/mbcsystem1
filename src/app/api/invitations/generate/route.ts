import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function encodeToken(payload: object): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

export async function POST(request: Request) {
  try {
    const { employeeId } = await request.json();

    if (!employeeId) {
      return NextResponse.json({ error: "employeeId is required" }, { status: 400 });
    }

    // Use the caller's session client — works for both admin and super_admin
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify caller is an active admin/supervisor
    const { data: callerProfile } = await supabase
      .from("profiles")
      .select("role, tenant_id, is_active")
      .eq("id", user.id)
      .single();

    if (!callerProfile?.is_active || !["admin", "super_admin", "supervisor"].includes(callerProfile.role ?? "")) {
      return NextResponse.json({ error: "Unauthorized — admin access required" }, { status: 403 });
    }

    // Build the employee query — filter by tenant for non-super-admins so RLS is respected
    let empQuery = supabase
      .from("employees")
      .select("id, full_name, email, phone, designation, status, tenant_id")
      .eq("id", employeeId);

    if (callerProfile.role !== "super_admin") {
      empQuery = empQuery.eq("tenant_id", callerProfile.tenant_id as string);
    }

    const { data: emp, error } = await empQuery.single();

    if (error || !emp) {
      return NextResponse.json({ error: "Employee not found or access denied" }, { status: 404 });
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
