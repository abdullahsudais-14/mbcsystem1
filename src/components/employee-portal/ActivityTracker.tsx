"use client";

import { useState, useEffect } from "react";
import {
  Activity, Footprints, Flame, MapPin,
  Wifi, WifiOff, AlertCircle, CheckCircle2,
  Clock, Camera, Navigation, ShieldCheck, Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useActivityTracker, type ActivityState } from "@/hooks/useActivityTracker";
import { useLocationTracker } from "@/hooks/useLocationTracker";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { useLanguage } from "@/hooks/useLanguage";
import Link from "next/link";

const ACTIVITY_STATE_KEYS: Record<ActivityState, { labelKey: string; color: string; bg: string; dot: string; descKey: string }> = {
  active:     { labelKey: "employee.stateActive",     color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200",  dot: "bg-emerald-400", descKey: "employee.stateActiveDesc"     },
  idle:       { labelKey: "employee.stateIdle",       color: "text-yellow-700",  bg: "bg-yellow-50 border-yellow-200",    dot: "bg-yellow-400",  descKey: "employee.stateIdleDesc"       },
  stationary: { labelKey: "employee.stateStationary", color: "text-slate-600",   bg: "bg-slate-50 border-slate-200",      dot: "bg-slate-400",   descKey: "employee.stateStationaryDesc" },
};

export function ActivityTracker() {
  const [trackingEnabled, setTrackingEnabled] = useState(false);
  const [clockInTime, setClockInTime]         = useState<string | null>(null);
  const [requestingPerm, setRequestingPerm]   = useState(false);
  const { isOnline } = useOfflineQueue();
  const { fmtTime } = useTenantSettings();
  const { t } = useLanguage();

  // Auto-start from selfie clock-in on Home page
  useEffect(() => {
    if (typeof window === "undefined") return;
    const active = localStorage.getItem("emp_tracking_active") === "1";
    const ciTime = localStorage.getItem("emp_clock_in_time");
    if (active) {
      setTrackingEnabled(true);
      setClockInTime(ciTime);
    }
  }, []);

  const {
    steps,
    calories,
    activityState,
    supported,
    permissionNeeded,
    isTracking,
    requestPermission,
  } = useActivityTracker(trackingEnabled);

  const { currentLocation, locationError } = useLocationTracker({ enabled: trackingEnabled, saveToDb: true });

  const actStateCfg = ACTIVITY_STATE_KEYS[activityState];

  // Live elapsed time since clock-in
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    if (!clockInTime) { setElapsed(""); return; }
    const tick = () => {
      const diff = Date.now() - new Date(clockInTime).getTime();
      const h = Math.floor(diff / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1_000);
      setElapsed(`${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [clockInTime]);

  const handlePermissionRequest = async () => {
    setRequestingPerm(true);
    await requestPermission();
    setRequestingPerm(false);
  };

  // ── Not clocked in ──────────────────────────────────────────────
  if (!trackingEnabled) {
    return (
      <div className="p-4 md:p-6 flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center shadow-sm">
          <Activity className="h-10 w-10 text-blue-400" />
        </div>
        <div>
          <p className="text-lg font-bold text-slate-800">{t("employee.noSession")}</p>
          <p className="text-sm text-slate-400 mt-1 max-w-xs">
            {t("employee.noSessionDesc")}
          </p>
        </div>
        <Link href="/employee">
          <div className="flex items-center gap-2 px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-2xl transition-colors shadow-lg shadow-orange-200">
            <Camera className="h-4 w-4" />
            {t("employee.goHome")}
          </div>
        </Link>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs text-slate-500 max-w-xs w-full">
          <p className="font-semibold text-slate-600 mb-2">{t("employee.autoTracked")}</p>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2"><Footprints className="h-3.5 w-3.5 text-blue-400" /> {t("employee.stepsDesc")}</li>
            <li className="flex items-center gap-2"><Flame className="h-3.5 w-3.5 text-orange-400" /> {t("employee.caloriesDesc")}</li>
            <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-emerald-400" /> {t("employee.gpsDesc")}</li>
            <li className="flex items-center gap-2"><Activity className="h-3.5 w-3.5 text-purple-400" /> {t("employee.activityDesc")}</li>
          </ul>
        </div>
      </div>
    );
  }

  // ── iOS / browser permission required ────────────────────────────
  if (permissionNeeded) {
    return (
      <div className="p-4 md:p-6 flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center">
        <div className="w-20 h-20 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center shadow-sm">
          <ShieldCheck className="h-10 w-10 text-amber-500" />
        </div>
        <div>
          <p className="text-lg font-bold text-slate-800">{t("employee.permRequired")}</p>
          <p className="text-sm text-slate-500 mt-1 max-w-xs">
            {t("employee.permDesc")}
          </p>
        </div>

        {/* Permission request — MUST be triggered by a user tap on iOS 13+ */}
        <Button
          onClick={handlePermissionRequest}
          loading={requestingPerm}
          className="gap-2 bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-200 px-6"
          size="lg"
        >
          {requestingPerm ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> {t("employee.requesting")}</>
          ) : (
            <><ShieldCheck className="h-4 w-4" /> {t("employee.enableMotionTracking")}</>
          )}
        </Button>

        <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-700 max-w-xs w-full text-left">
          <p className="font-semibold mb-1 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> {t("employee.howToAllow")}
          </p>
          <ul className="space-y-1">
            <li>• {t("employee.allowNote")}</li>
            <li>• {t("employee.iosNote")}</li>
            <li>• {t("employee.chromeNote")}</li>
          </ul>
        </div>
      </div>
    );
  }

  // ── Tracking started but event listener not yet delivering data ───
  if (trackingEnabled && supported && !isTracking) {
    return (
      <div className="p-4 md:p-6 flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <Loader2 className="h-10 w-10 text-blue-400 animate-spin" />
        <p className="text-sm font-semibold text-slate-700">{t("employee.startingSensor")}</p>
        <p className="text-xs text-slate-400 max-w-xs">
          {t("employee.sensorTakingLong")}
        </p>
      </div>
    );
  }

  // ── Live tracking view ─────────────────────────────────────────
  return (
    <div className="p-4 md:p-6 space-y-4">

      {/* Hero card */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-5 md:p-7 text-white shadow-lg">
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-sm font-semibold opacity-90">{t("employee.todayActivity")}</p>
            {clockInTime && (
              <p className="text-xs opacity-60 mt-0.5 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {t("employee.clockedInAt", { time: fmtTime(clockInTime) })}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
            <div className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
            <span className="text-[11px] font-semibold">{t("employee.live")}</span>
          </div>
        </div>

        {/* Elapsed timer */}
        {elapsed && (
          <p className="text-2xl md:text-3xl font-mono font-bold mt-3 mb-4 opacity-95">{elapsed}</p>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 border-t border-white/20 pt-4">
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold">{steps.toLocaleString()}</p>
            <p className="text-[11px] opacity-60 mt-0.5">{t("employee.steps")}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold">{calories}</p>
            <p className="text-[11px] opacity-60 mt-0.5">{t("employee.calories")}</p>
          </div>
          <div className="text-center">
            <div className={cn(
              "h-2.5 w-2.5 rounded-full mx-auto mb-1 mt-2",
              actStateCfg.dot,
              activityState === "active" ? "animate-pulse" : ""
            )} />
            <p className="text-sm font-bold capitalize">{t(actStateCfg.labelKey)}</p>
            <p className="text-[11px] opacity-60">{t("employee.activity")}</p>
          </div>
        </div>
      </div>

      {/* Activity state banner */}
      <Card className={cn("border", actStateCfg.bg)}>
        <CardContent className="p-4 flex items-center gap-3">
          <Activity className={cn("h-5 w-5 flex-shrink-0", actStateCfg.color)} />
          <div className="flex-1">
            <p className={cn("text-sm font-semibold", actStateCfg.color)}>{t(actStateCfg.labelKey)}</p>
            <p className="text-xs text-slate-500 mt-0.5">{t(actStateCfg.descKey)}</p>
          </div>
          <Badge className={cn("text-[10px] border-0 font-semibold", actStateCfg.bg, actStateCfg.color)}>
            Auto
          </Badge>
        </CardContent>
      </Card>

      {/* Desktop two-column: GPS + detail cards */}
      <div className="md:grid md:grid-cols-2 md:gap-4 space-y-4 md:space-y-0">

        {/* GPS card */}
        <Card className={cn("border", currentLocation ? "border-emerald-100 bg-emerald-50" : "border-slate-100")}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MapPin className={cn("h-4 w-4", currentLocation ? "text-emerald-600" : "text-slate-400")} />
                <p className="text-sm font-semibold text-slate-800">{t("employee.gpsLocation")}</p>
              </div>
              <Badge className={cn(
                "text-[10px] border",
                isOnline
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              )}>
                {isOnline
                  ? <><Wifi className="h-2.5 w-2.5 mr-1 inline" />{t("monitor.online")}</>
                  : <><WifiOff className="h-2.5 w-2.5 mr-1 inline" />{t("monitor.offline")}</>}
              </Badge>
            </div>

            {currentLocation ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {t("employee.gpsLockAcquired")}
                </div>
                <p className="text-[11px] font-mono text-slate-600 bg-white rounded-lg px-2 py-1.5 border border-slate-100">
                  {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}
                </p>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Navigation className="h-3 w-3" /> {t("employee.gpsAccuracy", { accuracy: currentLocation.accuracy })}
                </p>
              </div>
            ) : locationError ? (
              <div className="text-xs text-red-500 flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" /> {locationError}
              </div>
            ) : (
              <p className="text-xs text-slate-400">{t("employee.acquiringGpsPos")}</p>
            )}

            {!isOnline && (
              <p className="text-[10px] text-amber-600 mt-2 bg-amber-50 rounded-lg px-2 py-1 border border-amber-100">
                {t("employee.offlineQueueNote")}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Steps + calories detail */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-slate-100">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-2">
                <Footprints className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{steps.toLocaleString()}</p>
              <p className="text-xs text-slate-400 mt-0.5">{t("employee.stepsToday")}</p>
              <p className="text-[10px] text-slate-300 mt-0.5">{t("employee.kmDistance", { km: (steps * 0.000762).toFixed(2) })}</p>
            </CardContent>
          </Card>

          <Card className="border-slate-100">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-2">
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{calories}</p>
              <p className="text-xs text-slate-400 mt-0.5">{t("employee.caloriesBurned")}</p>
              <p className="text-[10px] text-slate-300 mt-0.5">{t("employee.estimated")}</p>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Desktop / unsupported sensor note */}
      {!supported && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <p>{t("employee.desktopNote")}</p>
        </div>
      )}

    </div>
  );
}
