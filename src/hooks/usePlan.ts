"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "./useAuth";
import { useSupabase } from "./useSupabase";
import { PLANS } from "@/lib/stripe";
import { queryCache } from "@/lib/query-cache";
import {
  PLAN_FEATURES,
  PLAN_ORDER,
  hasFeatureAccess,
  meetsOrExceedsPlan,
  minPlanForFeature,
  getUpgradeMessage,
} from "@/lib/permissions";
import type { Feature } from "@/lib/permissions";
import type { Tenant, SubscriptionPlan } from "@/types";

export type { Feature };

export function usePlan() {
  const { profile } = useAuth();
  const supabase = useSupabase();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTenant = useCallback(
    async (tenantId: string, bustCache = false) => {
      const cacheKey = `tenant:${tenantId}`;
      if (bustCache) queryCache.invalidate(cacheKey);

      const cached = queryCache.get<Tenant>(cacheKey);
      if (cached) { setTenant(cached); setLoading(false); return; }

      const { data } = await supabase
        .from("tenants")
        .select("*")
        .eq("id", tenantId)
        .single();
      if (data) queryCache.set(cacheKey, data, 60_000); // 60s TTL
      setTenant(data as Tenant | null);
      setLoading(false);
    },
    [supabase]
  );

  useEffect(() => {
    if (profile?.tenant_id) {
      fetchTenant(profile.tenant_id);
    } else if (profile !== null) {
      setLoading(false);
    }
  }, [profile, fetchTenant]);

  // Keep a ref so the realtime handler always calls the latest fetchTenant
  // without the subscription effect needing fetchTenant as a dependency.
  const fetchTenantRef = useRef(fetchTenant);
  useEffect(() => { fetchTenantRef.current = fetchTenant; }, [fetchTenant]);

  // Realtime: auto-refresh whenever the tenant row changes (plan upgrade, status change, etc.)
  // Depends only on tenantId — NOT on fetchTenant — so the channel is never
  // re-subscribed mid-session, which caused "cannot add callbacks after subscribe()".
  useEffect(() => {
    const tenantId = profile?.tenant_id;
    if (!tenantId) return;

    const channel = supabase
      .channel(`tenant-plan:${tenantId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "tenants", filter: `id=eq.${tenantId}` },
        () => fetchTenantRef.current(tenantId, true)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, profile?.tenant_id]); // fetchTenant intentionally excluded — use ref above

  const plan: SubscriptionPlan = (tenant?.subscription_plan as SubscriptionPlan) ?? "trial";
  const planInfo = PLANS[plan];

  const maxEmployees = tenant?.max_employees ?? PLANS[plan].max_employees;
  const maxSites = planInfo.max_sites;

  const canAddEmployee = (currentCount: number) =>
    maxEmployees === -1 || currentCount < maxEmployees;

  const canAddSite = (currentCount: number) =>
    maxSites === -1 || currentCount < maxSites;

  const isExpired =
    tenant?.subscription_status === "expired" ||
    tenant?.subscription_status === "cancelled";

  const isTrialExpired =
    plan === "trial" &&
    !!tenant?.trial_ends_at &&
    new Date(tenant.trial_ends_at) < new Date();

  const daysLeftInTrial = (() => {
    if (plan !== "trial" || !tenant?.trial_ends_at) return null;
    const diff = new Date(tenant.trial_ends_at).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  })();

  return {
    tenant,
    loading,
    plan,
    planInfo,
    maxEmployees,
    maxSites,

    // Employee / site limit helpers
    canAddEmployee,
    canAddSite,

    // Feature access — delegates to central permissions lib
    hasFeature: (feature: Feature) => hasFeatureAccess(plan, feature),
    requiresPlan: (required: SubscriptionPlan) => meetsOrExceedsPlan(plan, required),
    minPlanForFeature,
    getUpgradeMessage,
    allFeaturesForPlan: PLAN_FEATURES[plan],

    // Plan-order utility
    planIndex: PLAN_ORDER.indexOf(plan),

    // Subscription state
    isExpired,
    isTrialExpired,
    daysLeftInTrial,

    refetch: () =>
      profile?.tenant_id && fetchTenant(profile.tenant_id),
  };
}
