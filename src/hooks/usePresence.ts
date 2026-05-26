/**
 * usePresence
 *
 * Broadcasts the current user's "online" status into a Supabase Realtime
 * presence channel so admins can see who is actively using the app.
 *
 * The channel key is  `presence:tenant:{tenantId}`.
 * Each client tracks its profileId + a heartbeat timestamp.
 *
 * Usage: call this hook once in a layout component so it stays mounted.
 */

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const HEARTBEAT_MS = 60_000; // refresh presence every 60 seconds

export function usePresence() {
  const { profile, tenantId } = useAuth();
  const supabase  = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!profile?.id || !tenantId) return;

    const profileId = profile.id;
    const channelName = `presence:tenant:${tenantId}`;

    const channel = supabase.channel(channelName, {
      config: { presence: { key: profileId } },
    });

    channelRef.current = channel;

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({ profileId, ts: Date.now() });
      }
    });

    // Heartbeat to keep presence fresh
    const heartbeat = setInterval(async () => {
      if (channelRef.current) {
        await channelRef.current.track({ profileId, ts: Date.now() });
      }
    }, HEARTBEAT_MS);

    return () => {
      clearInterval(heartbeat);
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [profile?.id, tenantId, supabase]);
}
