"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Camera, CheckCircle2, XCircle, Loader2,
  RefreshCw, AlertTriangle, Wifi, WifiOff,
  Navigation, Timer, Zap, Play, PauseCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useAttendance } from "@/hooks/useAttendance";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { LiveClock } from "@/components/ui/LiveClock";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { useLanguage } from "@/hooks/useLanguage";
import type { Attendance } from "@/types";

type Step = "status" | "camera" | "preview" | "submitting" | "done_in" | "done_out";

interface GpsState {
  lat: number;
  lng: number;
  accuracy: number;
}

interface SiteOption { id: string; name: string }

export function AttendanceCapture() {
  const { t } = useLanguage();
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();
  const { clockIn, clockOut, resumeWork, getTodayAttendance, loading: hookLoading } = useAttendance();
  const { isOnline, queue, enqueue } = useOfflineQueue();
  const { fmtTime } = useTenantSettings();

  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [step, setStep]           = useState<Step>("status");
  const [todayAtt, setTodayAtt]   = useState<Attendance | null>(null);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [gps, setGps]             = useState<GpsState | null>(null);
  const [gpsError, setGpsError]   = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [sites, setSites]         = useState<SiteOption[]>([]);
  const [selectedSite, setSelectedSite] = useState("none");
  const [now, setNow]             = useState(new Date());
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [loading, setLoading]     = useState(true);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch today's attendance + sites
  const refresh = useCallback(async () => {
    if (!profile?.employee_id || !tenantId) { setLoading(false); return; }
    setLoading(true);
    const att = await getTodayAttendance(profile.employee_id);
    setTodayAtt(att);
    const { data } = await supabase.from("sites").select("id,name").eq("tenant_id", tenantId).eq("status", "active");
    setSites((data || []) as SiteOption[]);
    setLoading(false);
  }, [profile, tenantId, supabase, getTodayAttendance]);

  useEffect(() => { refresh(); }, [refresh]);

  // Acquire GPS
  const acquireGps = () => {
    setGpsLoading(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError("Geolocation not supported on this device");
      setGpsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) });
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(err.message);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // Camera helpers
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 540 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStep("camera");
      acquireGps();
    } catch {
      setCameraError("Camera access denied. You can still check in without a selfie.");
      toast.warning("Camera not available — proceeding without selfie");
      acquireGps();
      setStep("preview"); // skip camera, go straight to GPS preview
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    // Mirror so selfie appears natural
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    setSelfieUrl(canvas.toDataURL("image/jpeg", 0.85));
    stopCamera();
    setStep("preview");
  };

  const retakePhoto = async () => {
    setSelfieUrl(null);
    await startCamera();
  };

  useEffect(() => () => stopCamera(), []);

  // ── Clock In ──────────────────────────────────────────────────
  const handleClockIn = async () => {
    if (!profile?.employee_id) return;
    setStep("submitting");

    if (!isOnline) {
      enqueue({ type: "clock_in", payload: { employee_id: profile.employee_id, site_id: selectedSite !== "none" ? selectedSite : null, lat: gps?.lat, lng: gps?.lng } });
      toast.info("Queued for sync when online");
      setStep("done_in");
      return;
    }

    const att = await clockIn(
      profile.employee_id,
      selectedSite !== "none" ? selectedSite : undefined,
    );

    if (att) {
      setTodayAtt(att);
      // Store selfie locally for display
      if (selfieUrl) localStorage.setItem(`selfie_${att.id}`, selfieUrl);
      setStep("done_in");
    } else {
      setStep("preview");
    }
  };

  // ── Clock Out ─────────────────────────────────────────────────
  const handleClockOut = async () => {
    if (!todayAtt?.id) return;
    setStep("submitting");

    if (!isOnline) {
      enqueue({ type: "clock_out", payload: { attendance_id: todayAtt.id, lat: gps?.lat, lng: gps?.lng } });
      toast.info("Queued for sync when online");
      setStep("done_out");
      return;
    }

    const att = await clockOut(todayAtt.id);
    if (att) { setTodayAtt(att); setStep("done_out"); }
    else setStep("status");
  };

  const startClockIn  = () => { setSelfieUrl(null); setGps(null); setGpsError(null); startCamera(); };
  const startClockOut = () => { acquireGps(); setStep("preview"); };
  const resetToStatus = () => { stopCamera(); setSelfieUrl(null); setGps(null); setStep("status"); refresh(); };

  const handleResume = async () => {
    if (!todayAtt?.id) return;
    setStep("submitting");
    const att = await resumeWork(todayAtt.id);
    if (att) { setTodayAtt(att); setStep("status"); }
    else setStep("status");
  };

  const clocked    = !!todayAtt?.clock_in;
  const completed  = !!todayAtt?.clock_out;

  const liveHours = clocked && !completed && todayAtt?.clock_in
    ? ((now.getTime() - new Date(todayAtt.clock_in).getTime()) / 3_600_000)
    : null;

  // ── Status badge ──────────────────────────────────────────────
  const StatusBadge = () => {
    if (!isOnline) return (
      <Badge className="bg-amber-50 text-amber-700 border-amber-200 gap-1 text-xs">
        <WifiOff className="h-3 w-3" /> {t("employee.offlineMode")}
        {queue.length > 0 && ` · ${t("employee.pendingActions", { n: queue.length })}`}
      </Badge>
    );
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 text-xs">
        <Wifi className="h-3 w-3" /> {t("employee.live")}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 p-8">
        <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
        <p className="text-sm text-slate-400">{t("employee.loadingAttendance")}</p>
      </div>
    );
  }

  // ── STEP: STATUS (main hub) ───────────────────────────────────
  if (step === "status") {
    return (
      <div className="p-4 md:p-6 space-y-4">

        {/* Live clock */}
        <div className="text-center py-6 md:py-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl text-white shadow-lg">
          <p className="text-4xl md:text-6xl font-bold font-mono tracking-tight">
            <LiveClock showSeconds className="text-white" />
          </p>
          <p className="text-sm opacity-70 mt-1">
            <LiveClock showDate className="text-white" timeClassName="hidden" dateClassName="opacity-100" />
          </p>
          <div className="mt-3 flex justify-center"><StatusBadge /></div>
        </div>

        {/* Today summary */}
        {clocked && (
          <Card className="border-slate-100">
            <CardContent className="p-4 md:p-5 space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t("employee.todayRecord")}</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                  <p className="text-emerald-600 font-medium">{t("employee.clockIn")}</p>
                  <p className="text-emerald-800 font-bold text-base mt-0.5">
                    {fmtTime(todayAtt!.clock_in!)}
                  </p>
                  <Badge className="mt-1 text-[10px] capitalize bg-emerald-100 text-emerald-700 border-0">
                    {todayAtt?.clock_in_method || "manual"}
                  </Badge>
                </div>
                {completed ? (
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <p className="text-slate-500 font-medium">{t("employee.clockOut")}</p>
                    <p className="text-slate-800 font-bold text-base mt-0.5">
                      {fmtTime(todayAtt!.clock_out!)}
                    </p>
                    <p className="text-slate-400 text-[10px] mt-1">{todayAtt?.working_hours?.toFixed(2)}h worked</p>
                  </div>
                ) : (
                  <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
                    <p className="text-orange-600 font-medium">{t("employee.working")}</p>
                    <p className="text-orange-700 font-bold text-base mt-0.5 font-mono">
                      {liveHours != null ? `${Math.floor(liveHours)}h ${Math.floor((liveHours % 1) * 60)}m` : "—"}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
                      <p className="text-orange-400 text-[10px]">{t("employee.live")}</p>
                    </div>
                  </div>
                )}
              </div>

              {todayAtt?.clock_in_lat && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Navigation className="h-3.5 w-3.5 text-blue-400" />
                  GPS recorded: {todayAtt.clock_in_lat.toFixed(4)}, {todayAtt.clock_in_lng?.toFixed(4)}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Site selector (only before clock-in) */}
        {!clocked && (
          <Card className="border-slate-100">
            <CardContent className="p-4 space-y-2">
              <p className="text-xs font-semibold text-slate-500">{t("employee.selectSite")}</p>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger className="border-slate-200 text-sm">
                  <SelectValue placeholder={t("employee.chooseWorkSite")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("employee.noSpecificSite")}</SelectItem>
                  {sites.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {/* Action buttons */}
        {!clocked ? (
          <Button
            className="w-full h-14 text-base font-bold rounded-2xl bg-emerald-500 hover:bg-emerald-600 gap-3 shadow-lg shadow-emerald-200"
            onClick={startClockIn}
          >
            <Camera className="h-5 w-5" />
            {t("employee.clockInWithSelfie")}
          </Button>
        ) : !completed ? (
          <Button
            className="w-full h-14 text-base font-bold rounded-2xl gap-3 shadow-lg bg-slate-700 hover:bg-slate-800"
            onClick={startClockOut}
          >
            <PauseCircle className="h-5 w-5" />
            {t("employee.pauseClockOut")}
          </Button>
        ) : (
          /* Completed — show summary + Resume / Done */
          <div className="space-y-3">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-emerald-700 text-base">{t("employee.sessionComplete")}</p>
              <p className="text-sm text-slate-500 mt-1">
                {todayAtt?.working_hours != null
                  ? <><strong className="text-slate-700">{todayAtt.working_hours.toFixed(2)}h</strong> worked</>
                  : "—"}
                {(todayAtt?.overtime_hours ?? 0) > 0 && (
                  <span className="ml-2 text-orange-500 font-medium">+{todayAtt?.overtime_hours}h OT</span>
                )}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {fmtTime(todayAtt!.clock_in!)} → {fmtTime(todayAtt!.clock_out!)}
              </p>
            </div>

            {/* Resume button */}
            <Button
              className="w-full h-13 text-sm font-bold rounded-2xl gap-2 bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-100"
              onClick={handleResume}
              loading={hookLoading}
            >
              <Play className="h-4 w-4" />
              {t("employee.resumeWork")}
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ── STEP: CAMERA ──────────────────────────────────────────────
  if (step === "camera") {
    return (
      <div className="flex flex-col h-[calc(100vh-160px)] md:h-[600px] md:max-w-lg md:mx-auto md:rounded-2xl md:overflow-hidden">
        <div className="relative flex-1 bg-black overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />

          {/* Oval face guide */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-52 h-64 rounded-full border-4 border-white/60 border-dashed" />
          </div>

          {/* GPS status overlay */}
          <div className="absolute top-4 left-4">
            <div className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm",
              gps ? "bg-emerald-500/80 text-white" : gpsLoading ? "bg-amber-500/80 text-white" : "bg-slate-800/60 text-white"
            )}>
              {gpsLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Navigation className="h-3 w-3" />}
              {gps ? `GPS ±${gps.accuracy}m` : gpsLoading ? t("employee.gettingGps") : "No GPS"}
            </div>
          </div>

          {/* Cancel */}
          <button
            onClick={resetToStatus}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white hover:bg-black/60"
          >
            <XCircle className="h-5 w-5" />
          </button>

          {/* Hint text */}
          <div className="absolute bottom-24 inset-x-0 text-center">
            <p className="text-white/80 text-sm font-medium drop-shadow">{t("employee.positionFace")}</p>
          </div>
        </div>

        {/* Capture button */}
        <div className="bg-black py-6 flex items-center justify-center gap-8">
          <button onClick={resetToStatus} className="text-white/60 text-xs font-medium">{t("common.cancel")}</button>
          <button
            onClick={capturePhoto}
            className="w-16 h-16 rounded-full border-4 border-white bg-white/20 hover:bg-white/30 transition-all flex items-center justify-center shadow-lg"
          >
            <div className="w-12 h-12 rounded-full bg-white" />
          </button>
          <div className="w-14" />
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // ── STEP: PREVIEW (selfie taken, confirm submit) ───────────────
  if (step === "preview") {
    return (
      <div className="p-4 md:p-6 space-y-4 max-w-lg md:mx-auto">
        <div className="text-center">
          <p className="text-base font-bold text-slate-800">
            {clocked ? t("employee.confirmClockOut") : t("employee.confirmClockIn")}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            <LiveClock showSeconds />
          </p>
        </div>

        {/* Selfie preview or placeholder */}
        <div className="relative mx-auto w-44 h-44 rounded-2xl overflow-hidden bg-slate-100 border-4 border-orange-100 shadow-lg">
          {selfieUrl ? (
            <img src={selfieUrl} alt="Selfie" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
              <Camera className="h-10 w-10" />
              <p className="text-xs">{t("employee.noSelfie")}</p>
            </div>
          )}
          {selfieUrl && (
            <button
              onClick={retakePhoto}
              className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 hover:bg-black/70"
            >
              <RefreshCw className="h-3 w-3" /> {t("employee.retake")}
            </button>
          )}
        </div>

        {/* GPS card */}
        <Card className={cn("border", gps ? "border-emerald-100 bg-emerald-50" : gpsError ? "border-red-100 bg-red-50" : "border-slate-100")}>
          <CardContent className="p-3 flex items-center gap-3">
            {gpsLoading ? (
              <Loader2 className="h-5 w-5 text-slate-400 animate-spin flex-shrink-0" />
            ) : gps ? (
              <Navigation className="h-5 w-5 text-emerald-500 flex-shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              {gpsLoading ? (
                <p className="text-xs text-slate-500 font-medium">{t("employee.acquiringGps")}</p>
              ) : gps ? (
                <>
                  <p className="text-xs text-emerald-700 font-semibold">{t("employee.gpsLocationCaptured")}</p>
                  <p className="text-[10px] text-emerald-500 font-mono mt-0.5">{gps.lat.toFixed(5)}, {gps.lng.toFixed(5)} ±{gps.accuracy}m</p>
                </>
              ) : (
                <>
                  <p className="text-xs text-amber-700 font-semibold">{t("employee.gpsNotAvailable")}</p>
                  <p className="text-[10px] text-amber-500 mt-0.5">{gpsError || t("employee.continuingWithoutLocation")}</p>
                </>
              )}
            </div>
            {!gpsLoading && !gps && (
              <button onClick={acquireGps} className="text-[10px] text-orange-500 font-medium whitespace-nowrap hover:underline">
                {t("employee.retry")}
              </button>
            )}
          </CardContent>
        </Card>

        {/* Site (only for clock-in) */}
        {!clocked && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">{t("employee.workSite")}</p>
            <Select value={selectedSite} onValueChange={setSelectedSite}>
              <SelectTrigger className="border-slate-200 text-sm">
                <SelectValue placeholder={t("employee.selectSiteOptional")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("employee.noSpecificSite")}</SelectItem>
                {sites.map((s) => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Offline warning */}
        {!isOnline && (
          <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-700">
            <WifiOff className="h-4 w-4 flex-shrink-0" />
            {t("employee.offlineWarning")}
          </div>
        )}

        {/* Confirm / cancel */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-12 rounded-xl border-slate-200" onClick={resetToStatus}>
            {t("common.cancel")}
          </Button>
          <Button
            className={cn("h-12 rounded-xl font-semibold gap-2",
              !clocked ? "bg-emerald-500 hover:bg-emerald-600" : "bg-red-500 hover:bg-red-600"
            )}
            onClick={!clocked ? handleClockIn : handleClockOut}
            disabled={gpsLoading}
          >
            {!clocked ? <><Zap className="h-4 w-4" /> {t("employee.clockIn")}</> : <><CheckCircle2 className="h-4 w-4" /> {t("employee.clockOut")}</>}
          </Button>
        </div>
      </div>
    );
  }

  // ── STEP: SUBMITTING ─────────────────────────────────────────
  if (step === "submitting") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center border border-orange-100">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
        </div>
        <p className="font-semibold text-slate-800">{t("employee.recordingAttendance")}</p>
        <p className="text-sm text-slate-400">{t("employee.pleaseWait")}</p>
      </div>
    );
  }

  // ── STEP: DONE ───────────────────────────────────────────────
  const isDoneIn = step === "done_in";
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 p-8 text-center">
      <div className={cn(
        "w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg",
        isDoneIn ? "bg-emerald-500 shadow-emerald-200" : "bg-slate-600 shadow-slate-200"
      )}>
        {isDoneIn
          ? <CheckCircle2 className="h-10 w-10 text-white" />
          : <Timer className="h-10 w-10 text-white" />}
      </div>

      {selfieUrl && (
        <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-lg absolute opacity-0 pointer-events-none" aria-hidden>
          <img src={selfieUrl} alt="" />
        </div>
      )}

      <div>
        <p className="text-xl font-bold text-slate-800">
          {isDoneIn ? t("employee.clockedIn") : t("employee.clockedOut")}
        </p>
        <p className="text-3xl font-mono font-bold text-orange-500 mt-1">
          <LiveClock />
        </p>
        {!isDoneIn && todayAtt?.working_hours != null && (
          <p className="text-sm text-slate-400 mt-2">
            {t("employee.totalWorked")} <strong className="text-slate-700">{todayAtt.working_hours.toFixed(2)} hours</strong>
          </p>
        )}
        {!isOnline && (
          <p className="text-xs text-amber-600 mt-2 flex items-center justify-center gap-1">
            <WifiOff className="h-3 w-3" /> {t("employee.queuedSync")}
          </p>
        )}
      </div>

      <div className="flex gap-3 mt-2">
        <Button variant="outline" className="rounded-xl border-slate-200" onClick={resetToStatus}>
          {t("common.back")}
        </Button>
        {isDoneIn && (
          <Button className="rounded-xl bg-orange-500 hover:bg-orange-600" onClick={startClockOut} disabled={completed}>
            {completed ? t("employee.alreadyClockedOut") : t("employee.clockOutLater")}
          </Button>
        )}
      </div>
    </div>
  );
}
