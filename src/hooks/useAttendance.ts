"use client";

import { useState, useCallback } from "react";
import { useSupabase } from "./useSupabase";
import { useAuth } from "./useAuth";
import { calculateDistance } from "@/lib/utils";
import { toast } from "sonner";
import type { Attendance } from "@/types";
import type { WorkEntryPayload } from "@/components/attendance/WorkEntryModal";

export function useAttendance() {
  const supabase = useSupabase();
  const { tenantId, profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    });
  };

  const clockIn = useCallback(async (employeeId: string, siteId?: string) => {
    setLoading(true);
    try {
      let latitude: number | null = null;
      let longitude: number | null = null;

      try {
        const position = await getCurrentLocation();
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;

        if (siteId) {
          const { data: site } = await supabase
            .from("sites")
            .select("latitude,longitude,radius_meters")
            .eq("id", siteId)
            .single();

          if (site?.latitude && site?.longitude && latitude && longitude) {
            const distance = calculateDistance(latitude, longitude, site.latitude, site.longitude);
            if (distance > site.radius_meters) {
              toast.warning(`You are ${Math.round(distance)}m away from the site (limit: ${site.radius_meters}m)`);
            }
          }
        }
      } catch {
        toast.warning("Could not get GPS location, clocking in without GPS");
      }

      const today = new Date().toISOString().split("T")[0];
      const { data: existing } = await supabase
        .from("attendance")
        .select("id,clock_in")
        .eq("tenant_id", tenantId!)
        .eq("employee_id", employeeId)
        .eq("date", today)
        .single();

      if (existing?.clock_in) {
        toast.error("Already clocked in today");
        return null;
      }

      const { data, error } = await supabase
        .from("attendance")
        .upsert({
          tenant_id: tenantId!,
          employee_id: employeeId,
          site_id: siteId || null,
          date: today,
          clock_in: new Date().toISOString(),
          clock_in_lat: latitude,
          clock_in_lng: longitude,
          clock_in_method: latitude ? "gps" : "manual",
          status: "present",
          is_synced: true,
        })
        .select()
        .single();

      if (error) {
        toast.error("Failed to clock in: " + error.message);
        return null;
      }

      toast.success("Clocked in successfully!");
      return data as Attendance;
    } finally {
      setLoading(false);
    }
  }, [supabase, tenantId]);

  const clockOut = useCallback(async (attendanceId: string, workPayload?: WorkEntryPayload | null) => {
    setLoading(true);
    try {
      let latitude: number | null = null;
      let longitude: number | null = null;

      try {
        const position = await getCurrentLocation();
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
      } catch {
        // noop
      }

      const clockOutTime = new Date().toISOString();

      const { data: attendance } = await supabase
        .from("attendance")
        .select("clock_in")
        .eq("id", attendanceId)
        .single();

      let workingHours: number | null = null;
      if (attendance?.clock_in) {
        const start = new Date(attendance.clock_in);
        const end = new Date(clockOutTime);
        workingHours = Math.round(((end.getTime() - start.getTime()) / (1000 * 60 * 60)) * 100) / 100;
      }

      // Build notes JSON — preserve any existing data and append work entries
      let notesJson: string | null = null;
      if (workPayload && (workPayload.tasks.length > 0 || workPayload.notes.trim())) {
        notesJson = JSON.stringify({
          tasks: workPayload.tasks,
          notes: workPayload.notes,
          logged_at: clockOutTime,
        });
      }

      const { data, error } = await supabase
        .from("attendance")
        .update({
          clock_out: clockOutTime,
          clock_out_lat: latitude,
          clock_out_lng: longitude,
          clock_out_method: latitude ? "gps" : "manual",
          working_hours: workingHours,
          ...(notesJson !== null ? { notes: notesJson } : {}),
        })
        .eq("id", attendanceId)
        .select()
        .single();

      if (error) {
        toast.error("Failed to clock out: " + error.message);
        return null;
      }

      const taskCount = workPayload?.tasks?.length ?? 0;
      if (taskCount > 0) {
        toast.success(`Clocked out! ${taskCount} work ${taskCount === 1 ? "entry" : "entries"} saved.`);
      } else {
        toast.success("Clocked out successfully!");
      }
      return data as Attendance;
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const resumeWork = useCallback(async (attendanceId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("attendance")
        .update({ clock_out: null, clock_out_lat: null, clock_out_lng: null, working_hours: null })
        .eq("id", attendanceId)
        .select()
        .single();
      if (error) { toast.error("Failed to resume: " + error.message); return null; }
      toast.success("Work resumed!");
      return data as Attendance;
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const getTodayAttendance = useCallback(async (employeeId: string) => {
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase
      .from("attendance")
      .select("*")
      .eq("tenant_id", tenantId!)
      .eq("employee_id", employeeId)
      .eq("date", today)
      .single();
    return data as Attendance | null;
  }, [supabase, tenantId]);

  return { clockIn, clockOut, resumeWork, getTodayAttendance, loading, currentUser: profile };
}
