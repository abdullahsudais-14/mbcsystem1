"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export type ActivityState = "active" | "idle" | "stationary";

export interface ActivitySnapshot {
  steps: number;
  calories: number;
  activityState: ActivityState;
  timestamp: number;
}

const STEP_THRESHOLD   = 1.5;      // G-force delta to register a step (raised slightly to reduce false positives)
const MIN_STEP_MS      = 280;       // Min milliseconds between two valid steps (~107 steps/min max)
const IDLE_TIMEOUT_MS  = 60_000;   // 1 min no motion → idle
const STAT_TIMEOUT_MS  = 300_000;  // 5 min no motion → stationary
const CALORIES_PER_STEP = 0.04;    // kcal estimate (avg adult)

// Gravity magnitude — used to avoid a phantom step on the very first reading
const GRAVITY_MAG = 9.81;

export function useActivityTracker(enabled = true) {
  const [steps, setSteps]                     = useState(0);
  const [activityState, setActivityState]     = useState<ActivityState>("stationary");
  const [supported, setSupported]             = useState(false);
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [isTracking, setIsTracking]           = useState(false);

  // Use GRAVITY_MAG as the initial baseline so the very first reading doesn't spike
  const lastMagnitude  = useRef(GRAVITY_MAG);
  const lastStepTime   = useRef(0);
  const lastMotionTime = useRef(Date.now());
  const stepCount      = useRef(0);
  const idleTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track whether the event listener is actually attached
  const listenerAdded  = useRef(false);

  const resetIdleTimers = useCallback(() => {
    if (idleTimer.current)  clearTimeout(idleTimer.current);
    if (statTimer.current)  clearTimeout(statTimer.current);
    setActivityState("active");
    lastMotionTime.current = Date.now();

    idleTimer.current = setTimeout(() => setActivityState("idle"),        IDLE_TIMEOUT_MS);
    statTimer.current = setTimeout(() => setActivityState("stationary"),  STAT_TIMEOUT_MS);
  }, []);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    // Prefer accelerationIncludingGravity; fall back to linear acceleration.
    // Both can be null on certain browser / OS combinations.
    const accIG  = event.accelerationIncludingGravity;
    const accLin = event.acceleration;

    let magnitude: number;
    let usingGravityVector: boolean;

    if (accIG && (accIG.x !== null || accIG.y !== null || accIG.z !== null)) {
      const x = accIG.x ?? 0;
      const y = accIG.y ?? 0;
      const z = accIG.z ?? 0;
      magnitude = Math.sqrt(x * x + y * y + z * z);
      usingGravityVector = true;
    } else if (accLin && (accLin.x !== null || accLin.y !== null || accLin.z !== null)) {
      const x = accLin.x ?? 0;
      const y = accLin.y ?? 0;
      const z = accLin.z ?? 0;
      magnitude = Math.sqrt(x * x + y * y + z * z);
      usingGravityVector = false;
    } else {
      // Both vectors are null — sensor not providing data; nothing to do
      return;
    }

    // Use a lower threshold when there's no gravity component
    const threshold = usingGravityVector ? STEP_THRESHOLD : STEP_THRESHOLD * 0.3;

    const delta = Math.abs(magnitude - lastMagnitude.current);
    lastMagnitude.current = magnitude;

    const now = Date.now();

    // Step detection: significant acceleration spike + minimum time between steps
    if (delta > threshold && now - lastStepTime.current > MIN_STEP_MS) {
      lastStepTime.current = now;
      stepCount.current   += 1;
      setSteps((s) => s + 1);
      resetIdleTimers();
    }

    // Any perceptible movement resets idle timer
    if (delta > 0.25) {
      resetIdleTimers();
    }
  }, [resetIdleTimers]);

  /**
   * Attaches the devicemotion listener.
   * On iOS 13+, this MUST be called from a direct user-gesture handler (e.g. button onClick).
   * Calling it from a useEffect will cause requestPermission() to throw, so the caller should
   * also surface a button when permissionNeeded === true.
   */
  const startTracking = useCallback(async () => {
    if (typeof window === "undefined") return;

    if (!("DeviceMotionEvent" in window)) {
      setSupported(false);
      return;
    }

    setSupported(true);

    // iOS 13+ — needs explicit permission from a user gesture
    const DME = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied" | "default">;
    };

    if (typeof DME.requestPermission === "function") {
      try {
        const result = await DME.requestPermission();
        if (result !== "granted") {
          setPermissionNeeded(true);
          return;
        }
        // Permission granted — clear the flag
        setPermissionNeeded(false);
      } catch {
        // Thrown when called outside a user gesture on iOS
        setPermissionNeeded(true);
        return;
      }
    }

    // Avoid adding the listener twice
    if (listenerAdded.current) return;
    listenerAdded.current = true;

    // Reset baseline so the first reading doesn't produce a phantom step
    lastMagnitude.current = GRAVITY_MAG;

    window.addEventListener("devicemotion", handleMotion);
    setIsTracking(true);

    // Start idle timers
    idleTimer.current = setTimeout(() => setActivityState("idle"),        IDLE_TIMEOUT_MS);
    statTimer.current = setTimeout(() => setActivityState("stationary"),  STAT_TIMEOUT_MS);
  }, [handleMotion]);

  const stopTracking = useCallback(() => {
    if (listenerAdded.current) {
      window.removeEventListener("devicemotion", handleMotion);
      listenerAdded.current = false;
    }
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (statTimer.current) clearTimeout(statTimer.current);
    setIsTracking(false);
  }, [handleMotion]);

  const resetSteps = useCallback(() => {
    stepCount.current = 0;
    setSteps(0);
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopTracking();
      return;
    }
    // Attempt auto-start.
    // On Android this succeeds immediately.
    // On iOS it will set permissionNeeded=true so the UI can show a button.
    startTracking();
    return stopTracking;
  }, [enabled, startTracking, stopTracking]);

  return {
    steps,
    calories:         parseFloat((steps * CALORIES_PER_STEP).toFixed(1)),
    activityState,
    supported,
    permissionNeeded,
    isTracking,
    resetSteps,
    /** Call this from a button onClick to trigger the iOS permission dialog */
    requestPermission: startTracking,
  };
}
