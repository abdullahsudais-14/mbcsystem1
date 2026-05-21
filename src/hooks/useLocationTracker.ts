"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSupabase } from "./useSupabase";
import { useAuth } from "./useAuth";

export interface LocationPoint {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

interface LocationOptions {
  enabled?: boolean;
  intervalMs?: number;  // min time between DB saves (default 60s)
  saveToDb?: boolean;
}

const LOCATION_SAVE_INTERVAL = 60_000; // save to DB at most once per minute

export function useLocationTracker({
  enabled = false,
  intervalMs = LOCATION_SAVE_INTERVAL,
  saveToDb = true,
}: LocationOptions = {}) {
  const supabase = useSupabase();
  const { profile } = useAuth();

  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
  const [locationError, setLocationError]     = useState<string | null>(null);
  const [tracking, setTracking]               = useState(false);

  const watchId      = useRef<number | null>(null);
  const lastSavedAt  = useRef(0);
  const pendingQueue = useRef<LocationPoint[]>([]);

  const saveToDatabase = useCallback(async (point: LocationPoint) => {
    if (!profile?.employee_id || !saveToDb) return;

    // Flush any pending offline points first
    const toFlush = [...pendingQueue.current, point];
    pendingQueue.current = [];

    const empId = profile.employee_id;
    if (!empId) return;
    const rows = toFlush.map((p) => ({
      employee_id: empId,
      lat: p.lat,
      lng: p.lng,
      accuracy: p.accuracy,
      recorded_at: new Date(p.timestamp).toISOString(),
    }));

    await supabase.from("employee_locations").insert(rows);
  }, [supabase, profile, saveToDb]);

  const handlePosition = useCallback((pos: GeolocationPosition) => {
    const point: LocationPoint = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: Math.round(pos.coords.accuracy),
      timestamp: pos.timestamp,
    };

    setCurrentLocation(point);
    setLocationError(null);

    const now = Date.now();
    if (now - lastSavedAt.current >= intervalMs) {
      lastSavedAt.current = now;
      if (navigator.onLine) {
        saveToDatabase(point);
      } else {
        // Queue for later
        pendingQueue.current.push(point);
      }
    }
  }, [intervalMs, saveToDatabase]);

  const handleError = useCallback((err: GeolocationPositionError) => {
    setLocationError(err.message);
  }, []);

  // Flush pending when coming back online
  useEffect(() => {
    const onOnline = () => {
      const empId = profile?.employee_id;
      if (pendingQueue.current.length > 0 && empId) {
        const rows = pendingQueue.current.map((p) => ({
          employee_id: empId,
          lat: p.lat,
          lng: p.lng,
          accuracy: p.accuracy,
          recorded_at: new Date(p.timestamp).toISOString(),
        }));
        pendingQueue.current = [];
        supabase.from("employee_locations").insert(rows);
      }
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [supabase, profile]);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation || watchId.current !== null) return;

    setTracking(true);
    watchId.current = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      { enableHighAccuracy: true, maximumAge: 30_000, timeout: 20_000 }
    );
  }, [handlePosition, handleError]);

  const stopTracking = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setTracking(false);
  }, []);

  // Auto-start / auto-stop based on `enabled` flag
  useEffect(() => {
    if (enabled) startTracking();
    else stopTracking();
    return stopTracking;
  }, [enabled, startTracking, stopTracking]);

  return {
    currentLocation,
    locationError,
    tracking,
    startTracking,
    stopTracking,
  };
}
