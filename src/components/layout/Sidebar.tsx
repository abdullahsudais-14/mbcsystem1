"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Clock, DollarSign, Package,
  ShoppingCart, FileText, FolderOpen, MapPin, Warehouse,
  BarChart3, Settings, LogOut, HardHat, Building2,
  ChevronRight, Lock, TrendingUp, Briefcase, MonitorSmartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { useState } from "react";
import {
  PLAN_LABELS,
  PLAN_COLORS,
  getUpgradeMessage,
} from "@/lib/permissions";
import { useLanguage } from "@/hooks/useLanguage";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { Feature } from "@/lib/permissions";
import type { UserRole, SubscriptionPlan } from "@/types";

interface NavItem {
  /** i18n key under "sidebar.*" — used by t() */
  titleKey: string;
  href: string;
  icon: React.ReactNode;
  feature: Feature;
  roles?: UserRole[];
}

/**
 * Sidebar navigation items — ordered by plan tier.
 * Each item maps to a Feature from permissions.ts.
 * titleKey maps to sidebar.<key> in translations.
 */
const NAV_ITEMS: NavItem[] = [
  // ── Free Trial ──────────────────────────────────────────────────
  {
    titleKey: "dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    feature: "dashboard",
  },
  {
    titleKey: "employees",
    href: "/employees",
    icon: <Users className="h-4 w-4" />,
    feature: "employees",
    roles: ["super_admin", "admin", "supervisor"],
  },
  {
    titleKey: "attendance",
    href: "/attendance",
    icon: <Clock className="h-4 w-4" />,
    feature: "attendance",
  },

  // ── Starter+ ────────────────────────────────────────────────────
  {
    titleKey: "sites",
    href: "/sites",
    icon: <MapPin className="h-4 w-4" />,
    feature: "sites",
    roles: ["super_admin", "admin"],
  },
  {
    titleKey: "payroll",
    href: "/payroll",
    icon: <DollarSign className="h-4 w-4" />,
    feature: "payroll",
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    titleKey: "inventory",
    href: "/inventory",
    icon: <Package className="h-4 w-4" />,
    feature: "inventory",
    roles: ["super_admin", "admin", "supervisor"],
  },
  {
    titleKey: "projects",
    href: "/projects",
    icon: <FolderOpen className="h-4 w-4" />,
    feature: "projects",
  },
  {
    titleKey: "clients",
    href: "/clients",
    icon: <Briefcase className="h-4 w-4" />,
    feature: "clients",
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    titleKey: "reports",
    href: "/reports",
    icon: <BarChart3 className="h-4 w-4" />,
    feature: "reports",
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    titleKey: "monitor",
    href: "/monitor",
    icon: <MonitorSmartphone className="h-4 w-4" />,
    feature: "monitor",
    roles: ["super_admin", "admin", "supervisor"],
  },

  // ── Professional+ ───────────────────────────────────────────────
  {
    titleKey: "warehouses",
    href: "/warehouses",
    icon: <Warehouse className="h-4 w-4" />,
    feature: "warehouses",
    roles: ["super_admin", "admin"],
  },
  {
    titleKey: "procurement",
    href: "/procurement",
    icon: <ShoppingCart className="h-4 w-4" />,
    feature: "procurement",
    roles: ["super_admin", "admin", "accountant"],
  },
  {
    titleKey: "finance",
    href: "/finance",
    icon: <FileText className="h-4 w-4" />,
    feature: "finance",
    roles: ["super_admin", "admin", "accountant"],
  },

  // ── Always available ─────────────────────────────────────────────
  {
    titleKey: "settings",
    href: "/settings",
    icon: <Settings className="h-4 w-4" />,
    feature: "settings",
  },
];

/** Plan badge color map */
const PLAN_BADGE: Record<SubscriptionPlan, string> = {
  trial:        "bg-slate-700 text-slate-300",
  starter:      "bg-blue-900/60 text-blue-300",
  professional: "bg-purple-900/60 text-purple-300",
  enterprise:   "bg-amber-900/60 text-amber-300",
};

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { profile, signOut, hasRole } = useAuth();
  const { hasFeature, plan, tenant, loading: planLoading } = usePlan();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return item.roles.some((r) => hasRole(r));
  });

  return (
    <aside
      className={cn(
        "flex flex-col bg-slate-900 text-white transition-all duration-300 select-none",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* ── Logo / Brand ────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700/60">
        <div className="flex-shrink-0 w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg">
          <HardHat className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm leading-none truncate">
              {planLoading ? t("common.loading") : (tenant?.name ?? "My Company")}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{t("sidebar.companyPortal")}</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white transition-colors flex-shrink-0"
          aria-label="Toggle sidebar"
        >
          <ChevronRight
            className={cn("h-4 w-4 transition-transform", !collapsed && "rotate-180")}
          />
        </button>
      </div>

      {/* ── Plan badge ──────────────────────────────────────────── */}
      {!collapsed && !planLoading && (
        <div className="px-4 pt-3 pb-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
              PLAN_BADGE[plan]
            )}
          >
            <TrendingUp className="h-3 w-3" />
            {PLAN_LABELS[plan]} {t("plan.plan")}
          </span>
        </div>
      )}

      {/* ── Navigation ──────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {visibleItems.map((item) => {
          const isActive =
            pathname === item.href ||
            pathname.startsWith(item.href + "/");

          const isAccessible = !planLoading && hasFeature(item.feature);
          const upgradeMsg = getUpgradeMessage(item.feature);
          const title = t(`sidebar.${item.titleKey}`);

          return (
            <NavLink
              key={item.href}
              item={item}
              title={title}
              isActive={isActive}
              isAccessible={isAccessible}
              collapsed={collapsed}
              upgradeMsg={upgradeMsg}
            />
          );
        })}

        {/* Employee portal shortcut */}
        {profile?.employee_id && (
          <Link
            href="/employee"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
              pathname.startsWith("/employee")
                ? "bg-orange-500 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? t("sidebar.myPortal") : undefined}
          >
            <Clock className="h-4 w-4 flex-shrink-0" />
            {!collapsed && <span>{t("sidebar.myPortal")}</span>}
          </Link>
        )}

        {/* Super-admin portal */}
        {hasRole("super_admin") && (
          <Link
            href="/superadmin/dashboard"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
              pathname.startsWith("/superadmin")
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? t("sidebar.superAdmin") : undefined}
          >
            <Building2 className="h-4 w-4 flex-shrink-0" />
            {!collapsed && <span>{t("sidebar.superAdmin")}</span>}
          </Link>
        )}
      </nav>

      {/* ── Language switcher ───────────────────────────────────── */}
      {!collapsed && (
        <div className="px-2 pb-2">
          <LanguageSwitcher variant="compact" theme="dark" />
        </div>
      )}

      {/* ── User profile ────────────────────────────────────────── */}
      <div className="border-t border-slate-700/60 p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarImage src={profile?.avatar_url || ""} />
            <AvatarFallback className="bg-orange-500 text-white text-xs">
              {profile ? getInitials(profile.full_name) : "?"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{profile?.full_name}</p>
                <p className="text-xs text-slate-400 capitalize">
                  {profile?.role?.replace("_", " ")}
                </p>
              </div>
              <button
                onClick={signOut}
                className="text-slate-400 hover:text-red-400 transition-colors"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────
// NavLink sub-component — three visual states
// ─────────────────────────────────────────────────────────────────

interface NavLinkProps {
  item: NavItem;
  title: string;
  isActive: boolean;
  isAccessible: boolean;
  collapsed: boolean;
  upgradeMsg: string;
}

function NavLink({ item, title, isActive, isAccessible, collapsed, upgradeMsg }: NavLinkProps) {
  const { t } = useLanguage();
  return (
    <Link
      href={item.href}
      title={collapsed ? (isAccessible ? title : `${title} — ${upgradeMsg}`) : undefined}
      className={cn(
        "group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
        // ── Active ───────────────────────────────────────────────
        isActive && "bg-orange-500 text-white shadow-md",
        // ── Accessible (not active) ──────────────────────────────
        !isActive && isAccessible && "text-slate-300 hover:bg-slate-800 hover:text-white",
        // ── Locked ───────────────────────────────────────────────
        !isActive && !isAccessible && "text-slate-500 hover:bg-slate-800/40 hover:text-slate-400",
        collapsed && "justify-center px-2"
      )}
    >
      {/* Icon */}
      <span className="flex-shrink-0">{item.icon}</span>

      {!collapsed && (
        <>
          {/* Title */}
          <span className="flex-1 truncate">{title}</span>

          {/* Lock badge — only for locked items */}
          {!isAccessible && (
            <span className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 flex-shrink-0">
              <Lock className="h-2.5 w-2.5 text-orange-400" />
              <span className={cn("text-[10px] font-semibold leading-none", PLAN_COLORS[getRequiredPlanForFeature(item.feature)])}>
                {PLAN_LABELS[getRequiredPlanForFeature(item.feature)]}+
              </span>
            </span>
          )}
        </>
      )}

      {/* Tooltip for locked items in collapsed mode */}
      {collapsed && !isAccessible && (
        <div className="absolute left-full ml-2 z-50 hidden group-hover:flex items-center whitespace-nowrap bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 shadow-xl pointer-events-none">
          <Lock className="h-3 w-3 text-orange-400 mr-1.5" />
          {upgradeMsg}
        </div>
      )}

      {/* Tooltip for locked items in expanded mode */}
      {!collapsed && !isAccessible && (
        <div className="absolute left-full ml-2 z-50 hidden group-hover:flex items-center whitespace-nowrap bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 shadow-xl pointer-events-none">
          {upgradeMsg}
          <span className="ml-1 text-orange-400 font-medium">→ {t("plan.upgrade")}</span>
        </div>
      )}
    </Link>
  );
}

// Helper used only by NavLink to get the required plan for badge color
import { FEATURE_CONFIG } from "@/lib/permissions";
function getRequiredPlanForFeature(feature: Feature): SubscriptionPlan {
  return FEATURE_CONFIG[feature].requiredPlan;
}
