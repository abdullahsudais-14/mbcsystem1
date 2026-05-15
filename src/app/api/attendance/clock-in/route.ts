import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { employee_id, site_id, latitude, longitude } = await request.json();

    if (!employee_id) return NextResponse.json({ error: "employee_id required" }, { status: 400 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("tenant_id")
      .eq("id", user.id)
      .single();

    if (!profile?.tenant_id) return NextResponse.json({ error: "No tenant" }, { status: 400 });

    const today = new Date().toISOString().split("T")[0];

    const { data: existing } = await supabase
      .from("attendance")
      .select("id,clock_in")
      .eq("tenant_id", profile.tenant_id)
      .eq("employee_id", employee_id)
      .eq("date", today)
      .single();

    if (existing?.clock_in) {
      return NextResponse.json({ error: "Already clocked in today" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("attendance")
      .upsert({
        tenant_id: profile.tenant_id,
        employee_id,
        site_id: site_id || null,
        date: today,
        clock_in: new Date().toISOString(),
        clock_in_lat: latitude || null,
        clock_in_lng: longitude || null,
        clock_in_method: latitude ? "gps" : "manual",
        status: "present",
        is_synced: true,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ attendance: data });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
