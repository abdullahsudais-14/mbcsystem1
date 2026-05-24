import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function encodeToken(payload: object): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

export async function POST(request: Request) {
  try {
    const { employeeId, tenantId } = await request.json();

    if (!employeeId || !tenantId) {
      return NextResponse.json({ error: "employeeId and tenantId are required" }, { status: 400 });
    }

    const supabase = getAdminClient();

    // Verify employee belongs to tenant
    const { data: emp, error } = await supabase
      .from("employees")
      .select("id, full_name, email, phone, designation, status")
      .eq("id", employeeId)
      .eq("tenant_id", tenantId)
      .single();

    if (error || !emp) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    if (emp.status !== "active") {
      return NextResponse.json({ error: "Only active employees can receive invitations" }, { status: 400 });
    }

    // Build a 7-day token — not cryptographically signed but OTP is the security gate
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1_000;
    const payload = {
      eid: emp.id,
      tid: tenantId,
      name: emp.full_name,
      designation: emp.designation ?? "",
      prefill_email: emp.email ?? "",
      prefill_phone: emp.phone ?? "",
      exp: expiresAt,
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
