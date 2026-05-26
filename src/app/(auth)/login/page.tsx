"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, LayoutDashboard, ShieldCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

const DEMO_ACCOUNTS = {
  employee:   { email: "demo.employee@buildcore.com",   password: "demo@1234", dest: "/employee" },
  admin:      { email: "demo.admin@buildcore.com",      password: "demo@1234", dest: "/dashboard" },
  superadmin: { email: "demo.superadmin@buildcore.com", password: "demo@1234", dest: "/superadmin/dashboard" },
} as const;

export default function LoginPage() {
  const [launching, setLaunching] = useState<string | null>(null);
  const { t } = useLanguage();

  const PORTALS = [
    {
      key: "employee" as const,
      icon: Users,
      labelKey: "auth.employeeLabel",
      subKey: "auth.employeeSub",
      iconBg: "bg-orange-500",
      border: "border-orange-200 hover:border-orange-400",
      bg: "hover:bg-orange-50",
      badge: "bg-orange-100 text-orange-600",
      loadingColor: "text-orange-500",
    },
    {
      key: "admin" as const,
      icon: LayoutDashboard,
      labelKey: "auth.adminLabel",
      subKey: "auth.adminSub",
      iconBg: "bg-slate-700",
      border: "border-slate-200 hover:border-slate-500",
      bg: "hover:bg-slate-50",
      badge: "bg-slate-100 text-slate-700",
      loadingColor: "text-slate-600",
    },
    {
      key: "superadmin" as const,
      icon: ShieldCheck,
      labelKey: "auth.superAdminLabel",
      subKey: "auth.superAdminSub",
      iconBg: "bg-purple-600",
      border: "border-purple-200 hover:border-purple-500",
      bg: "hover:bg-purple-50",
      badge: "bg-purple-100 text-purple-700",
      loadingColor: "text-purple-600",
    },
  ] as const;

  const launch = async (key: keyof typeof DEMO_ACCOUNTS) => {
    setLaunching(key);
    try {
      const supabase = createClient();
      const demo = DEMO_ACCOUNTS[key];

      const { error } = await supabase.auth.signInWithPassword({
        email: demo.email,
        password: demo.password,
      });

      if (error) {
        toast.error(t("auth.signInFailed"));
        setLaunching(null);
        return;
      }

      // Hard navigate so the new page reads the session from storage cleanly
      window.location.href = demo.dest;
    } catch {
      toast.error(t("errors.generic"));
      setLaunching(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-xl font-bold text-white">{t("auth.chooseInterface")}</h1>
        <p className="text-sm text-slate-400 mt-1">{t("auth.selectRole")}</p>
      </div>

      {/* Launch cards */}
      <div className="space-y-3">
        {PORTALS.map(({ key, icon: Icon, labelKey, subKey, iconBg, border, bg, badge, loadingColor }) => {
          const isLoading = launching === key;
          return (
            <button
              key={key}
              onClick={() => launch(key)}
              disabled={!!launching}
              className={cn(
                "w-full group flex items-center gap-4 px-4 py-4 rounded-2xl border-2 bg-white transition-all duration-150 text-left",
                border, bg,
                launching && !isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
              )}
            >
              {/* Icon */}
              <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm", iconBg)}>
                <Icon className="h-5 w-5 text-white" />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 leading-tight">{t(labelKey)}</p>
                <p className="text-xs text-slate-400 mt-0.5">{t(subKey)}</p>
              </div>

              {/* Badge / Loader */}
              {isLoading ? (
                <Loader2 className={cn("h-5 w-5 animate-spin flex-shrink-0", loadingColor)} />
              ) : (
                <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0", badge)}>
                  {t("auth.launchPortal")}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Register link */}
      <p className="text-center text-sm text-slate-400">
        {t("auth.noAccount")}{" "}
        <Link href="/register" className="text-orange-400 hover:text-orange-300 font-medium">
          {t("auth.registerCompany")}
        </Link>
      </p>
    </div>
  );
}
