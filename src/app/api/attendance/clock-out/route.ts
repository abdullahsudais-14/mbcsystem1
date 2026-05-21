import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { attendance_id, latitude, longitude, work_payload } = await request.json();

    if (!attendance_id) return NextResponse.json({ error: "attendance_id required" }, { status: 400 });

    const clockOutTime = new Date().toISOString();

    const { data: attendance } = await supabase
      .from("attendance")
      .select("clock_in")
      .eq("id", attendance_id)
      .single();

    let workingHours = null;
    if (attendance?.clock_in) {
      const start = new Date(attendance.clock_in);
      const end = new Date(clockOutTime);
      workingHours = Math.round(((end.getTime() - start.getTime()) / (1000 * 60 * 60)) * 100) / 100;
    }

    // Build notes JSON from work_payload if provided
    const hasWorkPayload =
      work_payload &&
      ((Array.isArray(work_payload.tasks) && work_payload.tasks.length > 0) ||
        work_payload.notes?.trim());

    const notesJson: string | null = hasWorkPayload
      ? JSON.stringify({
          tasks: work_payload.tasks ?? [],
          notes: work_payload.notes ?? "",
          logged_at: clockOutTime,
        })
      : null;

    const { data, error } = await supabase
      .from("attendance")
      .update({
        clock_out: clockOutTime,
        clock_out_lat: latitude || null,
        clock_out_lng: longitude || null,
        clock_out_method: latitude ? "gps" : "manual",
        working_hours: workingHours,
        updated_at: clockOutTime,
        ...(notesJson !== null ? { notes: notesJson } : {}),
      })
      .eq("id", attendance_id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ attendance: data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
