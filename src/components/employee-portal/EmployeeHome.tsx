"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Camera, Clock, CalendarDays, DollarSign, TrendingUp,
  ChevronRight, CheckCircle2, XCircle, Timer,
  Umbrella, Footprints, Flame, Navigation, MapPin,
  Loader2, X, RotateCcw, Play, PauseCircle, ShieldCheck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useAttendance } from "@/hooks/useAttendance";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import { useLocationTracker } from "@/hooks/useLocationTracker";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { LiveClock } from "@/components/ui/LiveClock";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { useLanguage } from "@/hooks/useLanguage";
import type { Attendance } from "@/types";

interface MonthStats {
  present: number;
  absent: number;
  late: number;
  overtime: number;
  netSalary: number;
  paidLeaves: number;
}

interface RecentRecord {
  date: string;
  status: string;
  clock_in: string | null;
  clock_out: string | null;
  working_hours: number | null;
  overtime_hours: number | null;
}

const STAT_TILE_COLORS: Record<string, { bg: string; icon: string }> = {
  emerald: { bg: "bg-emerald-100", icon: "text-emerald-600" },
  red:     { bg: "bg-red-100",     icon: "text-red-600"     },
  blue:    { bg: "bg-blue-100",    icon: "text-blue-600"    },
  orange:  { bg: "bg-orange-100",  icon: "text-orange-600"  },
  purple:  { bg: "bg-purple-100",  icon: "text-purple-600"  },
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
  present:  { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />, label: "Present" },
  absent:   { color: "text-red-700",     bg: "bg-red-50 border-red-200",         icon: <XCircle className="h-4 w-4 text-red-500" />,         label: "Absent" },
  late:     { color: "text-yellow-700",  bg: "bg-yellow-50 border-yellow-200",   icon: <Timer className="h-4 w-4 text-yellow-500" />,         label: "Late" },
  half_day: { color: "text-orange-700",  bg: "bg-orange-50 border-orange-200",   icon: <Timer className="h-4 w-4 text-orange-400" />,         label: "Half Day" },
  leave:    { color: "text-blue-700",    bg: "bg-blue-50 border-blue-200",       icon: <CalendarDays className="h-4 w-4 text-blue-400" />,    label: "Leave" },
};

// ── Inline selfie camera ───────────────────────────────────────────
interface SelfieCaptureProps {
  onCapture: (dataUrl: string, gps: { lat: number; lng: number; accuracy: number } | null) => void;
  onClose: () => void;
}

function SelfieCapture({ onCapture, onClose }: SelfieCaptureProps) {
  const { t } = useLanguage();
  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const streamRef  = useRef<MediaStream | null>(null);
  const [preview, setPreview]     = useState<string | null>(null);
  const [gps, setGps]             = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(true);
  const [cameraErr, setCameraErr] = useState<string | null>(null);

  // Start camera + GPS on mount
  useEffect(() => {
    let cancelled = false;

    const startStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 540 } },
        });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        if (!cancelled) setCameraErr(t("employee.cameraUnavailable"));
      }
    };

    startStream();
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        if (!cancelled) {
          setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) });
          setGpsLoading(false);
        }
      },
      () => { if (!cancelled) setGpsLoading(false); },
      { enableHighAccuracy: true, timeout: 12000 }
    );

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) {
      // No camera — proceed without selfie
      onCapture("", gps);
      return;
    }
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    canvas.width  = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d")!;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    streamRef.current?.getTracks().forEach(t => t.stop());
    setPreview(dataUrl);
  };

  const retake = async () => {
    setPreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 540 } },
      });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
    } catch { /* noop */ }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Close */}
      <button onClick={onClose} className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/50 flex items-center justify-center text-white">
        <X className="h-5 w-5" />
      </button>

      {/* Camera / Preview */}
      <div className="relative flex-1 overflow-hidden">
        {!preview ? (
          <>
            {cameraErr ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <Camera className="h-16 w-16 text-white/40" />
                <p className="text-white/70 text-sm">{cameraErr}</p>
                <Button onClick={() => onCapture("", gps)} className="bg-orange-500 hover:bg-orange-600">
                  {t("employee.continueWithoutSelfie")}
                </Button>
              </div>
            ) : (
              <video
                ref={videoRef} autoPlay playsInline muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
            )}
            {/* Face guide oval */}
            {!cameraErr && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-52 h-64 rounded-full border-4 border-white/60 border-dashed" />
              </div>
            )}
            {/* GPS chip */}
            <div className="absolute top-4 left-4">
              <div className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm",
                gps ? "bg-emerald-500/80 text-white" : gpsLoading ? "bg-amber-500/80 text-white" : "bg-black/40 text-white/70"
              )}>
                {gpsLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Navigation className="h-3 w-3" />}
                {gps ? `GPS ±${gps.accuracy}m` : gpsLoading ? t("employee.gettingGps") : "No GPS"}
              </div>
            </div>
          </>
        ) : (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Controls */}
      <div className="bg-black/90 py-6 px-6 flex items-center justify-center gap-8">
        {!preview ? (
          <>
            <button onClick={onClose} className="text-white/60 text-sm font-medium">{t("common.cancel")}</button>
            <button
              onClick={capture}
              className="w-18 h-18 rounded-full border-4 border-white bg-white/20 hover:bg-white/30 transition-all flex items-center justify-center"
              style={{ width: 72, height: 72 }}
            >
              <div className="w-14 h-14 rounded-full bg-white" />
            </button>
            <div className="w-14" />
          </>
        ) : (
          <>
            <button onClick={retake} className="flex items-center gap-2 text-white/70 text-sm font-medium hover:text-white">
              <RotateCcw className="h-4 w-4" /> {t("employee.retake")}
            </button>
            <button
              onClick={() => onCapture(preview, gps)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-8 py-3 rounded-2xl flex items-center gap-2 transition-colors"
            >
              <CheckCircle2 className="h-5 w-5" /> {t("common.confirm")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main EmployeeHome ─────────────────────────────────────────────
export function EmployeeHome() {
  const { t } = useLanguage();
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();
  const { clockIn, clockOut, resumeWork, getTodayAttendance, loading: attLoading } = useAttendance();
  const { fmtTime, fmtDate } = useTenantSettings();
  const [now, setNow] = useState(new Date());
  const [todayAtt, setTodayAtt] = useState<Attendance | null>(null);
  const [monthStats, setMonthStats] = useState<MonthStats>({ present: 0, absent: 0, late: 0, overtime: 0, netSalary: 0, paidLeaves: 0 });
  const [recent, setRecent] = useState<RecentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekDots, setWeekDots] = useState<{ day: string; status: string | null }[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [clockingIn, setClockinIn] = useState(false);
  const [trackingActive, setTrackingActive] = useState(false);

  // Activity + location tracking (auto-start after clock-in via selfie)
  const {
    steps,
    calories,
    activityState,
    permissionNeeded,
    requestPermission,
  } = useActivityTracker(trackingActive);
  useLocationTracker({ enabled: trackingActive, saveToDb: true });

  // For iOS: allow the user to tap "Enable Motion" from within the work card
  const handleMotionPermission = async () => {
    await requestPermission();
  };

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchData = useCallback(async () => {
    if (!profile?.employee_id || !tenantId) { setLoading(false); return; }
    setLoading(true);
    const empId = profile.employee_id;
    const today = new Date();
    const month = today.getMonth() + 1;
    const year  = today.getFullYear();
    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;

    const [todayData, monthData, payData, recentData] = await Promise.all([
      getTodayAttendance(empId),
      supabase.from("attendance").select("status, overtime_hours").eq("tenant_id", tenantId).eq("employee_id", empId).gte("date", monthStart),
      supabase.from("payroll").select("net_salary").eq("tenant_id", tenantId).eq("employee_id", empId).eq("month", month).eq("year", year).single(),
      supabase.from("attendance").select("date, status, clock_in, clock_out, working_hours, overtime_hours").eq("tenant_id", tenantId).eq("employee_id", empId).order("date", { ascending: false }).limit(5),
    ]);

    setTodayAtt(todayData);
    // Auto-start tracking if already clocked in today (or persisted from selfie)
    if (todayData?.clock_in && !todayData.clock_out) {
      setTrackingActive(true);
      localStorage.setItem("emp_tracking_active", "1");
    } else {
      localStorage.removeItem("emp_tracking_active");
    }

    type AttRow = { status: string; overtime_hours: number };
    const att: AttRow[] = (monthData.data || []) as AttRow[];
    setMonthStats({
      present:    att.filter(a => a.status === "present").length,
      absent:     att.filter(a => a.status === "absent").length,
      late:       att.filter(a => a.status === "late").length,
      overtime:   att.reduce((s, a) => s + (a.overtime_hours || 0), 0),
      netSalary:  payData.data?.net_salary || 0,
      paidLeaves: att.filter(a => a.status === "leave").length,
    });
    setRecent((recentData.data || []) as RecentRecord[]);

    const dots: { day: string; status: string | null }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const ds = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("en-US", { weekday: "narrow" });
      const found = (recentData.data as RecentRecord[] | null || []).find(r => r.date === ds);
      dots.push({ day: dayName, status: found?.status || null });
    }
    setWeekDots(dots);
    setLoading(false);
  }, [profile, tenantId, supabase, getTodayAttendance]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // After selfie capture → clock in
  const handleSelfieCapture = async (selfieDataUrl: string, _gps: { lat: number; lng: number; accuracy: number } | null) => {
    setShowCamera(false);
    if (!profile?.employee_id) return;
    setClockinIn(true);

    // Save selfie locally for display
    const att = await clockIn(profile.employee_id, undefined);
    if (att) {
      if (selfieDataUrl) localStorage.setItem(`selfie_${att.id}`, selfieDataUrl);
      localStorage.setItem("emp_tracking_active", "1");
      localStorage.setItem("emp_clock_in_time", new Date().toISOString());
      setTodayAtt(att);
      setTrackingActive(true);
      toast.success(t("employee.clockedInSuccess"));
    }
    setClockinIn(false);
  };

  const handleClockOut = async () => {
    if (!todayAtt?.id) return;
    const att = await clockOut(todayAtt.id);
    if (att) {
      localStorage.removeItem("emp_tracking_active");
      localStorage.removeItem("emp_clock_in_time");
      setTodayAtt(att);
      setTrackingActive(false);
      toast.success(t("employee.pausedHours", { h: att.working_hours?.toFixed(1) ?? "0" }));
    }
  };

  const handleResume = async () => {
    if (!todayAtt?.id) return;
    const att = await resumeWork(todayAtt.id);
    if (att) {
      localStorage.setItem("emp_tracking_active", "1");
      setTodayAtt(att);
      setTrackingActive(true);
    }
  };

  const clocked   = !!todayAtt?.clock_in;
  const completed = !!todayAtt?.clock_out;

  const liveWorkHours = clocked && !completed && todayAtt?.clock_in
    ? ((now.getTime() - new Date(todayAtt.clock_in).getTime()) / 3_600_000)
    : null;

  const dotColor = (status: string | null) =>
    !status         ? "bg-slate-200"
    : status === "present" ? "bg-emerald-400"
    : status === "absent"  ? "bg-red-400"
    : status === "late"    ? "bg-yellow-400"
    : status === "leave"   ? "bg-blue-400"
    : "bg-orange-300";

  const greeting = now.getHours() < 12 ? t("employee.goodMorning") : now.getHours() < 17 ? t("employee.goodAfternoon") : t("employee.goodEvening");

  return (
    <>
      {/* Selfie camera overlay */}
      {showCamera && (
        <SelfieCapture
          onCapture={handleSelfieCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      <div className="p-4 md:p-6 space-y-4 md:space-y-5">

        {/* ── Hero Clock ─────────────────────────────────────────── */}
        <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-5 md:p-6 text-white shadow-lg">
          <p className="text-sm font-medium opacity-80">{greeting}, {profile?.full_name?.split(" ")[0] || "there"} 👋</p>
          <p className="text-4xl md:text-5xl font-bold font-mono mt-2 tracking-tight">
            <LiveClock showSeconds className="text-white" />
          </p>
          <p className="text-sm opacity-70 mt-1">
            <LiveClock showDate showTimezone className="text-white" timeClassName="hidden" dateClassName="opacity-100" tzClassName="ml-1.5 opacity-60" />
          </p>
          {/* Week dots */}
          <div className="flex gap-2 mt-4">
            {weekDots.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className={`h-2.5 w-2.5 rounded-full ${dotColor(d.status)} shadow-sm`} />
                <span className="text-[9px] opacity-60 font-medium">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Clock-In Card ─────────────────────────────────────── */}
        {!clocked ? (
          /* Selfie clock-in CTA */
          <div
            onClick={() => !clockingIn && setShowCamera(true)}
            className={cn(
              "cursor-pointer rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50 p-6 flex flex-col items-center gap-3 hover:bg-orange-100 hover:border-orange-300 transition-all select-none",
              clockingIn && "opacity-60 cursor-wait"
            )}
          >
            {clockingIn ? (
              <>
                <Loader2 className="h-12 w-12 text-orange-400 animate-spin" />
                <p className="text-sm font-semibold text-orange-700">{t("employee.recordingAttendance")}</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-200">
                  <Camera className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <p className="text-base font-bold text-orange-700">{t("employee.tapToStartDay")}</p>
                  <p className="text-xs text-orange-500 mt-1">{t("employee.selfieDesc")}</p>
                </div>
                <div className="flex items-center gap-4 text-[10px] text-orange-400 font-medium mt-1">
                  <span className="flex items-center gap-1"><Camera className="h-3 w-3" /> Selfie</span>
                  <span className="flex items-center gap-1"><Navigation className="h-3 w-3" /> GPS</span>
                  <span className="flex items-center gap-1"><Footprints className="h-3 w-3" /> {t("employee.steps")}</span>
                  <span className="flex items-center gap-1"><Flame className="h-3 w-3" /> {t("employee.calories")}</span>
                </div>
              </>
            )}
          </div>
        ) : !completed ? (
          /* Active work card */
          <Card className="border-emerald-100 overflow-hidden shadow-sm">
            <div className="bg-emerald-500 px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-100 font-medium">{t("employee.workingSince")}</p>
                <p className="text-white font-bold text-lg">
                  {fmtTime(todayAtt!.clock_in!)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-emerald-100">{t("employee.duration")}</p>
                <p className="text-white font-mono font-bold text-lg">
                  {liveWorkHours != null
                    ? `${Math.floor(liveWorkHours)}h ${Math.floor((liveWorkHours % 1) * 60)}m`
                    : "—"}
                </p>
              </div>
            </div>

            {/* Live activity stats */}
            {trackingActive && (
              <>
                {/* iOS / browser permission banner — shown when sensor access is blocked */}
                {permissionNeeded && (
                  <button
                    onClick={handleMotionPermission}
                    className="w-full flex items-center justify-center gap-2 bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t("employee.enableMotion")}
                  </button>
                )}

                <div className="grid grid-cols-3 gap-0 border-b border-slate-100 bg-white">
                  <div className="px-4 py-3 border-r border-slate-100 text-center">
                    <Footprints className="h-4 w-4 text-blue-500 mx-auto mb-0.5" />
                    <p className="text-lg font-bold text-slate-800">{steps.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400">{t("employee.steps")}</p>
                  </div>
                  <div className="px-4 py-3 border-r border-slate-100 text-center">
                    <Flame className="h-4 w-4 text-orange-500 mx-auto mb-0.5" />
                    <p className="text-lg font-bold text-slate-800">{calories}</p>
                    <p className="text-[10px] text-slate-400">{t("employee.calories")}</p>
                  </div>
                  <div className="px-4 py-3 text-center">
                    <div className={cn(
                      "h-2 w-2 rounded-full mx-auto mb-1 mt-1",
                      activityState === "active" ? "bg-emerald-400 animate-pulse" : "bg-slate-300"
                    )} />
                    <p className="text-sm font-bold text-slate-800 capitalize">{activityState}</p>
                    <p className="text-[10px] text-slate-400">{t("employee.activity")}</p>
                  </div>
                </div>
              </>
            )}

            <CardContent className="p-4">
              <Button
                className="w-full h-11 rounded-xl bg-slate-700 hover:bg-slate-800 font-semibold gap-2"
                onClick={handleClockOut}
                loading={attLoading}
              >
                <PauseCircle className="h-4 w-4" /> {t("employee.pauseClockOut")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Session paused — show summary + Resume */
          <Card className="border-slate-100 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-slate-600 to-slate-700 px-4 py-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-300 font-medium">{t("employee.sessionPaused")}</p>
                  <p className="font-bold text-base mt-0.5">
                    {fmtTime(todayAtt!.clock_in!)} → {fmtTime(todayAtt!.clock_out!)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-300">{t("employee.worked")}</p>
                  <p className="text-xl font-bold font-mono">{todayAtt?.working_hours?.toFixed(1) ?? "0.0"}h</p>
                </div>
              </div>
            </div>

            <CardContent className="p-4 space-y-3">
              {/* Steps/calories summary if tracked */}
              {(steps > 0 || calories > 0) && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center bg-blue-50 rounded-xl p-2.5 border border-blue-100">
                    <p className="text-lg font-bold text-blue-700">{steps.toLocaleString()}</p>
                    <p className="text-[10px] text-blue-500">{t("employee.steps")}</p>
                  </div>
                  <div className="text-center bg-orange-50 rounded-xl p-2.5 border border-orange-100">
                    <p className="text-lg font-bold text-orange-700">{calories}</p>
                    <p className="text-[10px] text-orange-500">{t("employee.calories")}</p>
                  </div>
                </div>
              )}
              <Button
                className="w-full h-11 rounded-xl bg-orange-500 hover:bg-orange-600 font-semibold gap-2 shadow-sm"
                onClick={handleResume}
                loading={attLoading}
              >
                <Play className="h-4 w-4" /> {t("employee.resumeWork")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Monthly Stats ───────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">{t("employee.thisMonth")}</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 md:gap-3">
            {[
              { label: t("employee.statPresent"),   value: monthStats.present,                   icon: CheckCircle2, color: "emerald" },
              { label: t("employee.statAbsent"),    value: monthStats.absent,                    icon: XCircle,      color: "red"     },
              { label: t("employee.statOt"),        value: monthStats.overtime.toFixed(1),       icon: TrendingUp,   color: "blue"    },
              { label: t("employee.statNetPay"),    value: formatCurrency(monthStats.netSalary), icon: DollarSign,   color: "orange"  },
              { label: t("employee.statLeaves"),    value: monthStats.paidLeaves,                icon: Umbrella,     color: "purple"  },
              { label: t("employee.statLateDays"),  value: monthStats.late,                      icon: Timer,        color: "orange"  },
            ].map(({ label, value, icon: Icon, color }) => {
              const colors = STAT_TILE_COLORS[color];
              return (
                <Card key={label} className="border-slate-100 shadow-sm">
                  <CardContent className="p-3 md:p-4 text-center">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center mb-1.5 mx-auto ${colors.bg}`}>
                      <Icon className={`h-3.5 w-3.5 ${colors.icon}`} />
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium leading-tight">{label}</p>
                    <p className="text-lg font-bold text-slate-800 mt-0.5 leading-tight">{value}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* ── Quick Actions ─────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">{t("employee.quickAccess")}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { href: "/employee/history",  icon: CalendarDays, label: t("employee.attendanceLabel"), sub: t("employee.viewHistory"),    color: "text-purple-500 bg-purple-50" },
              { href: "/employee/payroll",  icon: DollarSign,   label: t("employee.mySalary"),         sub: t("employee.payslips"),       color: "text-emerald-500 bg-emerald-50" },
              { href: "/employee/activity", icon: Footprints,   label: t("employee.activityLabel"),    sub: t("employee.stepsCalories"),  color: "text-blue-500 bg-blue-50" },
              { href: "/employee/profile",  icon: MapPin,       label: t("employee.myProfile"),        sub: t("employee.infoSettings"),   color: "text-orange-500 bg-orange-50" },
            ].map(({ href, icon: Icon, label, sub, color }) => (
              <Link key={href} href={href}>
                <Card className="border-slate-100 hover:shadow-md transition-all cursor-pointer h-full shadow-sm">
                  <CardContent className="p-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Recent Attendance ────────────────────────────────────── */}
        <Card className="border-slate-100 shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500" />
              {t("employee.recentAttendance")}
            </p>
            <Link href="/employee/history" className="text-xs text-orange-500 font-medium flex items-center gap-0.5 hover:text-orange-600">
              {t("employee.seeAll")} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-0 divide-y divide-slate-50">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="px-4 py-3 flex gap-3">
                    <div className="h-8 w-8 bg-slate-100 rounded-full animate-pulse" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-slate-100 rounded animate-pulse w-24" />
                      <div className="h-2.5 bg-slate-100 rounded animate-pulse w-36" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recent.length === 0 ? (
              <p className="text-center py-8 text-sm text-slate-400">{t("employee.noAttendanceRecords")}</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {recent.map((r) => {
                  const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.absent;
                  return (
                    <div key={r.date} className="px-4 py-3 flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg} border`}>
                        {cfg.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800">
                          {fmtDate(r.date)}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {r.clock_in
                            ? fmtTime(r.clock_in) + (r.clock_out ? ` – ${fmtTime(r.clock_out)}` : ` ${t("employee.noClockOut")}`)
                            : t("employee.noCheckIn")}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-xs font-semibold ${cfg.color}`}>
                          {r.status === "present" ? t("attendance.present")
                            : r.status === "absent" ? t("attendance.absent")
                            : r.status === "late" ? t("attendance.late")
                            : r.status === "half_day" ? t("attendance.halfDay")
                            : r.status === "leave" ? t("attendance.onLeave")
                            : cfg.label}
                        </span>
                        {r.working_hours != null && <span className="text-[10px] text-slate-400">{r.working_hours.toFixed(1)}h</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bottom spacer for mobile nav */}
        <div className="h-2 md:hidden" />
      </div>
    </>
  );
}
