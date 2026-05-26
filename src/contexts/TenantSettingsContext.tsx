"use client";

/**
 * TenantSettingsContext
 *
 * Loads the tenant's date/time/locale/currency settings from
 * `tenants.settings` (a JSONB column) and makes them available
 * globally through `useTenantSettings()`.
 *
 * The context also exposes pre-bound formatting helpers so
 * components never need to import datetime.ts directly.
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  DEFAULT_DT_CONFIG,
  formatTZDate,
  formatTZTime,
  formatTZDateTime,
  formatRelativeTime,
  formatTZCurrency,
  todayInTimezone,
  nowInTimezone,
  getTimezoneLabel,
} from "@/lib/datetime";
import type { TenantDateTimeConfig } from "@/lib/datetime";

// ── Context value shape ──────────────────────────────────────────────────────

interface TenantSettingsContextValue {
  /** Raw config (timezone, locale, currency, timeFormat, dateFormat) */
  config: TenantDateTimeConfig;

  /** true while first load is in progress */
  loading: boolean;

  // Pre-bound formatting helpers — no need to pass config every time
  fmtDate:     (date: string | Date | null | undefined) => string;
  fmtTime:     (date: string | Date | null | undefined, showSeconds?: boolean) => string;
  fmtDateTime: (date: string | Date | null | undefined) => string;
  fmtRelative: (date: string | Date | null | undefined) => string;
  fmtCurrency: (amount: number) => string;

  /** "YYYY-MM-DD" string for today in the tenant's timezone */
  todayStr: () => string;

  /** Current Date object shifted to the tenant's timezone */
  nowInTz: () => Date;

  /** e.g. "PKT +05:00" */
  tzLabel: string;
}

const TenantSettingsContext = createContext<TenantSettingsContextValue | null>(null);

// ── Helper: parse settings JSON safely ──────────────────────────────────────

function parseSettings(raw: unknown): Partial<TenantDateTimeConfig> {
  if (!raw || typeof raw !== "object") return {};
  const s = raw as Record<string, unknown>;
  return {
    ...(typeof s.timezone   === "string" ? { timezone:   s.timezone   } : {}),
    ...(typeof s.locale     === "string" ? { locale:     s.locale     } : {}),
    ...(typeof s.currency   === "string" ? { currency:   s.currency   } : {}),
    ...(typeof s.timeFormat === "string" && ["12h","24h"].includes(s.timeFormat as string)
      ? { timeFormat: s.timeFormat as "12h" | "24h" }
      : {}),
    ...(typeof s.dateFormat === "string"
      ? { dateFormat: s.dateFormat as TenantDateTimeConfig["dateFormat"] }
      : {}),
  };
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function TenantSettingsProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const supabase = createClient();

  const [config, setConfig] = useState<TenantDateTimeConfig>(DEFAULT_DT_CONFIG);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async (tenantId: string) => {
    const { data } = await supabase
      .from("tenants")
      .select("settings")
      .eq("id", tenantId)
      .single();

    if (data?.settings) {
      setConfig({ ...DEFAULT_DT_CONFIG, ...parseSettings(data.settings) });
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (profile?.tenant_id) {
      fetchSettings(profile.tenant_id);
    } else if (profile !== null) {
      // Logged in but no tenant (e.g. super_admin) — use defaults
      setLoading(false);
    }
  }, [profile, fetchSettings]);

  // Re-fetch when supabase Realtime signals a tenant settings change
  useEffect(() => {
    if (!profile?.tenant_id) return;
    const channel = supabase
      .channel(`tenant-settings:${profile.tenant_id}`)
      .on(
        "postgres_changes",
        {
          event:  "UPDATE",
          schema: "public",
          table:  "tenants",
          filter: `id=eq.${profile.tenant_id}`,
        },
        (payload) => {
          const settings = (payload.new as Record<string, unknown>).settings;
          if (settings) setConfig({ ...DEFAULT_DT_CONFIG, ...parseSettings(settings) });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile?.tenant_id, supabase]);

  const tzLabel = useMemo(() => getTimezoneLabel(config.timezone), [config.timezone]);

  const value: TenantSettingsContextValue = useMemo(() => ({
    config,
    loading,
    tzLabel,
    fmtDate:     (d)        => formatTZDate(d, config),
    fmtTime:     (d, sec)   => formatTZTime(d, config, sec),
    fmtDateTime: (d)        => formatTZDateTime(d, config),
    fmtRelative: (d)        => formatRelativeTime(d, config),
    fmtCurrency: (n)        => formatTZCurrency(n, config),
    todayStr:    ()         => todayInTimezone(config.timezone),
    nowInTz:     ()         => nowInTimezone(config.timezone),
  }), [config, loading, tzLabel]);

  return (
    <TenantSettingsContext.Provider value={value}>
      {children}
    </TenantSettingsContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useTenantSettings(): TenantSettingsContextValue {
  const ctx = useContext(TenantSettingsContext);
  if (!ctx) {
    // Graceful fallback outside the provider (e.g. server components calling
    // client helpers) — return defaults bound to UTC/en-US
    return {
      config:      DEFAULT_DT_CONFIG,
      loading:     false,
      tzLabel:     "UTC +00:00",
      fmtDate:     (d)      => formatTZDate(d),
      fmtTime:     (d, sec) => formatTZTime(d, DEFAULT_DT_CONFIG, sec),
      fmtDateTime: (d)      => formatTZDateTime(d),
      fmtRelative: (d)      => formatRelativeTime(d),
      fmtCurrency: (n)      => formatTZCurrency(n),
      todayStr:    ()       => todayInTimezone("UTC"),
      nowInTz:     ()       => nowInTimezone("UTC"),
    };
  }
  return ctx;
}
