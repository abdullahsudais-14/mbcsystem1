"use client";

import { useState, useEffect, useCallback } from "react";

const QUEUE_KEY = "emp_portal_offline_queue";

export interface OfflineAction {
  id: string;
  type: "clock_in" | "clock_out";
  payload: Record<string, unknown>;
  timestamp: number;
}

export function useOfflineQueue() {
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<OfflineAction[]>([]);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const stored = localStorage.getItem(QUEUE_KEY);
    if (stored) {
      try { setQueue(JSON.parse(stored)); } catch { /* noop */ }
    }

    const handleOnline  = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online",  handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online",  handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const enqueue = useCallback((action: Omit<OfflineAction, "id" | "timestamp">) => {
    const item: OfflineAction = {
      ...action,
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      timestamp: Date.now(),
    };
    setQueue((prev) => {
      const next = [...prev, item];
      localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
      return next;
    });
    return item;
  }, []);

  const dequeue = useCallback((id: string) => {
    setQueue((prev) => {
      const next = prev.filter((a) => a.id !== id);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
    localStorage.removeItem(QUEUE_KEY);
  }, []);

  return { isOnline, queue, enqueue, dequeue, clearQueue };
}
