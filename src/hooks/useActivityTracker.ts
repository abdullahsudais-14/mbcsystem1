"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export type ActivityState = "active" | "idle" | "stationary";

export interface ActivitySnapshot {
  steps: number;
  calories: number;
  activityState: ActivityState;
  timestamp: number;
}

const STEP_THRESHOLD = 1.2;      // G-force delta to register a step
const IDLE_TIMEOUT_MS = 60_000;  // 1 min no motion → idle
const STAT_TIMEOUT_MS = 300_000; // 5 min no motion → stationary
const CALORIES_PER_STEP = 0.04;  // kcal estimate (avg adult)

export function useActivityTracker(enabled = true) {
  const [steps, setSteps]               = useState(0);
  const [activityState, setActivityState] = useState<ActivityState>("stationary");
  const [supported, setSupported]       = useState(false);
  const [permissionNeeded, setPermissionNeeded] = useState(false);

  const lastMagnitude  = useRef(0);
  const lastStepTime   = useRef(0);
  const lastMotionTime = useRef(Date.now());
  const stepCount      = useRef(0);
  const idleTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);

  const calories = parseFloat((stepCount.current * CALORIES_PER_STEP).toFixed(1));

  const resetIdleTimers = useCallback(() => {
    if (idleTimer.current)  clearTimeout(idleTimer.current);
    if (statTimer.current)  clearTimeout(statTimer.current);
    setActivityState("active");
    lastMotionTime.current = Date.now();

    idleTimer.current = setTimeout(() => setActivityState("idle"), IDLE_TIMEOUT_MS);
    statTimer.current = setTimeout(() => setActivityState("stationary"), STAT_TIMEOUT_MS);
  }, []);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const x = acc.x ?? 0;
    const y = acc.y ?? 0;
    const z = acc.z ?? 0;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    const delta = Math.abs(magnitude - lastMagnitude.current);
    lastMagnitude.current = magnitude;

    const now = Date.now();

    // Step detection: significant acceleration spike with min 250ms between steps
    if (delta > STEP_THRESHOLD && now - lastStepTime.current > 250) {
      lastStepTime.current = now;
      stepCount.current += 1;
      setSteps((s) => s + 1);
      resetIdleTimers();
    }

    // General motion (any movement) resets idle without necessarily counting steps
    if (delta > 0.3) {
      resetIdleTimers();
    }
  }, [resetIdleTimers]);

  const startTracking = useCallback(async () => {
    if (typeof window === "undefined") return;

    if (!("DeviceMotionEvent" in window)) {
      setSupported(false);
      return;
    }

    setSupported(true);

    // iOS 13+ requires explicit permission
    const DeviceMotionEventTyped = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };

    if (typeof DeviceMotionEventTyped.requestPermission === "function") {
      try {
        const permission = await DeviceMotionEventTyped.requestPermission();
        if (permission !== "granted") {
          setPermissionNeeded(true);
          return;
        }
      } catch {
        setPermissionNeeded(true);
        return;
      }
    }

    window.addEventListener("devicemotion", handleMotion);
    // Set initial idle state
    idleTimer.current = setTimeout(() => setActivityState("idle"), IDLE_TIMEOUT_MS);
    statTimer.current = setTimeout(() => setActivityState("stationary"), STAT_TIMEOUT_MS);
  }, [handleMotion]);

  const stopTracking = useCallback(() => {
    window.removeEventListener("devicemotion", handleMotion);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (statTimer.current) clearTimeout(statTimer.current);
  }, [handleMotion]);

  const resetSteps = useCallback(() => {
    stepCount.current = 0;
    setSteps(0);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    startTracking();
    return stopTracking;
  }, [enabled, startTracking, stopTracking]);

  return {
    steps,
    calories: parseFloat((steps * CALORIES_PER_STEP).toFixed(1)),
    activityState,
    supported,
    permissionNeeded,
    resetSteps,
    requestPermission: startTracking,
  };
}
