/**
 * Central permission configuration for all plan-based feature access.
 * This is the single source of truth — sidebar, PlanGate, middleware,
 * and API guards all derive their rules from here.
 *
 * To add a new feature: add it to Feature, FEATURE_CONFIG, and PLAN_FEATURES.
 * To add a new plan:   add it to Plan, PLAN_ORDER, and PLAN_FEATURES.
 */

import type { SubscriptionPlan } from "@/types";

export type Feature =
  | "dashboard"
  | "employees"
  | "attendance"
  | "settings"
  | "sites"
  | "payroll"
  | "inventory"
  | "projects"
  | "clients"
  | "reports"
  | "warehouses"
  | "procurement"
  | "finance"
  | "advanced_reports"
  | "monitor";

/** Hierarchy — index position determines "higher than" comparisons */
export const PLAN_ORDER: SubscriptionPlan[] = [
  "trial",
  "starter",
  "professional",
  "enterprise",
];

/** Human-readable labels for UI display */
export const PLAN_LABELS: Record<SubscriptionPlan, string> = {
  trial:        "Free Trial",
  starter:      "Starter",
  professional: "Professional",
  enterprise:   "Enterprise",
};

export const PLAN_COLORS: Record<SubscriptionPlan, string> = {
  trial:        "text-slate-400",
  starter:      "text-blue-400",
  professional: "text-purple-400",
  enterprise:   "text-amber-400",
};

/**
 * Per-feature config: which plan unlocks it and meta for UI.
 *
 * Plan access is cumulative upward:
 *   "starter" means starter, professional, and enterprise all have access.
 */
export const FEATURE_CONFIG: Record<
  Feature,
  { requiredPlan: SubscriptionPlan; label: string; route: string }
> = {
  // ── Free Trial ──────────────────────────────────────────────────
  dashboard:       { requiredPlan: "trial",        label: "Dashboard",        route: "/dashboard" },
  employees:       { requiredPlan: "trial",        label: "Employees",        route: "/employees" },
  attendance:      { requiredPlan: "trial",        label: "Attendance",       route: "/attendance" },
  settings:        { requiredPlan: "trial",        label: "Settings",         route: "/settings" },

  // ── Starter ─────────────────────────────────────────────────────
  sites:           { requiredPlan: "starter",      label: "Sites",            route: "/sites" },
  payroll:         { requiredPlan: "starter",      label: "Payroll",          route: "/payroll" },
  inventory:       { requiredPlan: "starter",      label: "Inventory",        route: "/inventory" },
  projects:        { requiredPlan: "starter",      label: "Projects",         route: "/projects" },
  clients:         { requiredPlan: "starter",      label: "Clients",          route: "/clients" },
  reports:         { requiredPlan: "starter",      label: "Reports",          route: "/reports" },
  monitor:         { requiredPlan: "starter",      label: "Field Monitor",    route: "/monitor" },

  // ── Professional ─────────────────────────────────────────────────
  warehouses:      { requiredPlan: "professional", label: "Warehouses",       route: "/warehouses" },
  procurement:     { requiredPlan: "professional", label: "Procurement",      route: "/procurement" },
  finance:         { requiredPlan: "professional", label: "Finance",          route: "/finance" },
  advanced_reports:{ requiredPlan: "professional", label: "Advanced Reports", route: "/reports/advanced" },
};

/** All features unlocked per plan (additive / inherited from lower plans) */
export const PLAN_FEATURES: Record<SubscriptionPlan, Feature[]> = {
  trial: [
    "dashboard", "employees", "attendance", "settings",
  ],
  starter: [
    "dashboard", "employees", "attendance", "settings",
    "sites", "payroll", "inventory", "projects", "clients", "reports", "monitor",
  ],
  professional: [
    "dashboard", "employees", "attendance", "settings",
    "sites", "payroll", "inventory", "projects", "clients", "reports", "monitor",
    "warehouses", "procurement", "finance", "advanced_reports",
  ],
  enterprise: [
    "dashboard", "employees", "attendance", "settings",
    "sites", "payroll", "inventory", "projects", "clients", "reports", "monitor",
    "warehouses", "procurement", "finance", "advanced_reports",
  ],
};

// ─────────────────────────────────────────────────────────────────
// Pure helper functions (usable in server and client contexts)
// ─────────────────────────────────────────────────────────────────

/** True if userPlan has access to the given feature */
export function hasFeatureAccess(
  userPlan: SubscriptionPlan,
  feature: Feature
): boolean {
  return PLAN_FEATURES[userPlan].includes(feature);
}

/** True if userPlan meets or exceeds requiredPlan */
export function meetsOrExceedsPlan(
  userPlan: SubscriptionPlan,
  requiredPlan: SubscriptionPlan
): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(requiredPlan);
}

/** Returns the minimum plan that unlocks a feature */
export function minPlanForFeature(feature: Feature): SubscriptionPlan {
  return FEATURE_CONFIG[feature].requiredPlan;
}

/**
 * Resolve which feature (if any) a URL pathname maps to.
 * Matches by longest prefix so /reports/advanced beats /reports.
 */
export function featureForRoute(pathname: string): Feature | null {
  let best: Feature | null = null;
  let bestLen = 0;

  for (const [feature, cfg] of Object.entries(FEATURE_CONFIG) as [Feature, (typeof FEATURE_CONFIG)[Feature]][]) {
    if (pathname === cfg.route || pathname.startsWith(cfg.route + "/")) {
      if (cfg.route.length > bestLen) {
        best = feature;
        bestLen = cfg.route.length;
      }
    }
  }
  return best;
}

/**
 * True if the given pathname is accessible for userPlan.
 * Routes not in FEATURE_CONFIG are always accessible.
 */
export function canAccessRoute(
  userPlan: SubscriptionPlan,
  pathname: string
): boolean {
  const feature = featureForRoute(pathname);
  if (!feature) return true;
  return hasFeatureAccess(userPlan, feature);
}

/** Tooltip / upgrade message shown on locked sidebar items */
export function getUpgradeMessage(feature: Feature): string {
  const plan = FEATURE_CONFIG[feature].requiredPlan;
  return `Available in ${PLAN_LABELS[plan]}+`;
}
