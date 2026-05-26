"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Clock, CalendarDays, Banknote,
  Wifi, WifiOff, LogOut, Activity, User,
  Menu, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { usePresence } from "@/hooks/usePresence";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LiveClock } from "@/components/ui/LiveClock";
import { TenantSettingsProvider } from "@/contexts/TenantSettingsContext";
import { getInitials } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/employee",            icon: LayoutDashboard, labelKey: "employee.navHome",        exact: true  },
  { href: "/employee/attendance", icon: Clock,           labelKey: "sidebar.attendance",      exact: false },
  { href: "/employee/history",    icon: CalendarDays,    labelKey: "employee.navHistory",     exact: false },
  { href: "/employee/payroll",    icon: Banknote,        labelKey: "employee.navSalary",      exact: false },
  { href: "/employee/activity",   icon: Activity,        labelKey: "employee.navActivity",    exact: false },
  { href: "/employee/profile",    icon: User,            labelKey: "settings.profile",        exact: false },
];

interface Props { children: React.ReactNode }

function PortalSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar skeleton (desktop) */}
      <div className="hidden md:flex w-60 flex-col bg-white border-r border-slate-100 p-4 gap-3">
        <div className="h-10 w-32 bg-slate-100 rounded-xl animate-pulse mb-4" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
      {/* Content */}
      <div className="flex-1 flex flex-col">
        <div className="h-14 bg-white border-b border-slate-100 animate-pulse" />
        <div className="p-4 md:p-6 space-y-4">
          <div className="h-36 bg-slate-100 rounded-2xl animate-pulse" />
          <div className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname,
  profile,
  isOnline,
  queue,
  onSignOut,
  onClose,
}: {
  pathname: string;
  profile: { full_name: string; role?: string; avatar_url?: string | null } | null;
  isOnline: boolean;
  queue: unknown[];
  onSignOut: () => void;
  onClose?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-none">{t("employee.brandName")}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{t("employee.brandSub")}</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-slate-600 p-1">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* User card */}
      {profile && (
        <div className="px-4 py-3 border-b border-slate-50">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarImage src={profile.avatar_url || ""} />
              <AvatarFallback className="bg-orange-100 text-orange-700 text-xs font-semibold">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{profile.full_name}</p>
              <p className="text-[10px] text-slate-400 capitalize truncate">{profile.role?.replace("_", " ")}</p>
            </div>
          </div>
          {/* Online badge */}
          <div className="flex items-center gap-2 mt-2">
            <span className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
              isOnline
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-red-50 text-red-500 border-red-200"
            )}>
              {isOnline ? <Wifi className="h-2.5 w-2.5" /> : <WifiOff className="h-2.5 w-2.5" />}
              {isOnline ? t("monitor.online") : t("monitor.offline")}
            </span>
            {queue.length > 0 && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-600">
                {t("employee.pendingActions", { n: queue.length })}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, icon: Icon, labelKey, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-orange-50 text-orange-600 shadow-sm"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <Icon className={cn("h-4.5 w-4.5 flex-shrink-0", isActive ? "stroke-[2.5]" : "stroke-2")} />
              {t(labelKey)}
              {isActive && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-orange-500" />}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-3 border-t border-slate-100">
        <button
          onClick={onSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {t("employee.signOut")}
        </button>
      </div>
    </div>
  );
}

export function EmployeePortalLayout({ children }: Props) {
  const { t } = useLanguage();
  const pathname   = usePathname();
  const router     = useRouter();
  const { user, profile, loading, signOut } = useAuth();
  const { isOnline, queue } = useOfflineQueue();
  // Broadcast online presence to admin monitor
  usePresence();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pageTitles: Record<string, string> = {
    "/employee":            t("sidebar.dashboard"),
    "/employee/attendance": t("sidebar.attendance"),
    "/employee/history":    t("employee.navHistory"),
    "/employee/payroll":    t("employee.mySalary"),
    "/employee/profile":    t("settings.profile"),
    "/employee/sites":      t("employee.mySites"),
    "/employee/activity":   t("employee.navActivity"),
  };
  const pageTitle = pageTitles[pathname] ?? t("employee.portalTitle");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // Close mobile nav on route change
  useEffect(() => { setMobileNavOpen(false); }, [pathname]);

  if (loading || !user) return <PortalSkeleton />;

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  const sidebarProps = {
    pathname,
    profile: profile ? { full_name: profile.full_name, role: profile.role, avatar_url: profile.avatar_url } : null,
    isOnline,
    queue,
    onSignOut: handleSignOut,
  };

  return (
    <TenantSettingsProvider>
    <div className="min-h-screen bg-slate-50 flex">

      {/* ── Desktop Sidebar ──────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-slate-100 shadow-sm fixed inset-y-0 left-0 z-30">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* ── Mobile Drawer Overlay ────────────────────────────────── */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl">
            <SidebarContent {...sidebarProps} onClose={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}

      {/* ── Main area ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col md:ml-60 min-h-screen">

        {/* Top header */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-4 h-14">
            {/* Mobile: hamburger + title */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileNavOpen(true)}
                className="md:hidden text-slate-500 hover:text-slate-800 transition-colors p-1 -ml-1"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm font-bold text-slate-800">{pageTitle}</p>
                <p className="text-[10px] text-slate-400 hidden sm:block">{t("employee.portalTitle")}</p>
              </div>
            </div>

            {/* Live clock (desktop) */}
            <div className="hidden md:flex items-center text-xs text-slate-400 font-medium tabular-nums">
              <LiveClock showTimezone />
            </div>

            {/* Right: status + avatar (mobile only — desktop shows in sidebar) */}
            <div className="md:hidden flex items-center gap-2">
              <span className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                isOnline
                  ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                  : "bg-red-50 text-red-500 border-red-200"
              )}>
                {isOnline ? <Wifi className="h-2.5 w-2.5" /> : <WifiOff className="h-2.5 w-2.5" />}
                {isOnline ? t("monitor.online") : t("monitor.offline")}
              </span>
              <Avatar className="h-7 w-7">
                <AvatarImage src={profile?.avatar_url || ""} />
                <AvatarFallback className="bg-orange-500 text-white text-[10px] font-semibold">
                  {profile ? getInitials(profile.full_name) : "?"}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
          <div className="max-w-4xl mx-auto w-full">
            {children}
          </div>
        </main>

        {/* ── Mobile Bottom Nav ─────────────────────────────────── */}
        <nav className="fixed bottom-0 left-0 right-0 z-20 md:hidden bg-white border-t border-slate-100 shadow-lg safe-area-pb">
          <div className="flex items-stretch max-w-screen-sm mx-auto">
            {NAV_ITEMS.map(({ href, icon: Icon, labelKey, exact }) => {
              const isActive = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[9px] font-semibold transition-all",
                    isActive ? "text-orange-500" : "text-slate-400"
                  )}
                >
                  <div className={cn("p-1.5 rounded-xl", isActive ? "bg-orange-50" : "")}>
                    <Icon className={cn("h-4.5 w-4.5", isActive ? "stroke-[2.5]" : "stroke-2")} />
                  </div>
                  {t(labelKey)}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
    </TenantSettingsProvider>
  );
}
