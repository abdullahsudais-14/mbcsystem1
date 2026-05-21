"use client";

import { useEffect, useCallback } from "react";
import { useSupabase } from "./useSupabase";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

type ChangeHandler<T> = (payload: RealtimePostgresChangesPayload<T & Record<string, unknown>>) => void;

export function useRealtime<T extends Record<string, unknown>>(
  table: string,
  tenantId: string | null | undefined,
  onInsert?: ChangeHandler<T>,
  onUpdate?: ChangeHandler<T>,
  onDelete?: ChangeHandler<T>
) {
  const supabase = useSupabase();

  useEffect(() => {
    if (!tenantId) return;

    const channel = supabase
      .channel(`realtime:${table}:${tenantId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table,
          filter: `tenant_id=eq.${tenantId}`,
        },
        (payload) => {
          const typedPayload = payload as RealtimePostgresChangesPayload<T & Record<string, unknown>>;
          if (payload.eventType === "INSERT" && onInsert) onInsert(typedPayload);
          if (payload.eventType === "UPDATE" && onUpdate) onUpdate(typedPayload);
          if (payload.eventType === "DELETE" && onDelete) onDelete(typedPayload);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, table, tenantId, onInsert, onUpdate, onDelete]);
}

export function useNotificationsRealtime(
  userId: string | null | undefined,
  tenantId: string | null | undefined,
  onNew: (notification: Record<string, unknown>) => void
) {
  const supabase = useSupabase();

  const stableOnNew = useCallback(onNew, [onNew]);

  useEffect(() => {
    if (!userId || !tenantId) return;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => stableOnNew(payload.new)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId, tenantId, stableOnNew]);
}
