"use client";

import {
  Building2, CreditCard, LayoutDashboard, BarChart3,
  Users, Activity, ShieldCheck, Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/hooks/useLanguage";

export default function ManagementSupportLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const NAV = [
    { href: "/superadmin/dashboard",  icon: LayoutDashboard, labelKey: "superadmin.nav.overview"           },
    { href: "/superadmin/tenants",    icon: Building2,       labelKey: "superadmin.nav.companies"          },
    { href: "/superadmin/employees",  icon: Users,           labelKey: "superadmin.nav.employeeAnalytics"  },
    { href: "/superadmin/analytics",  icon: BarChart3,       labelKey: "superadmin.nav.platformAnalytics"  },
    { href: "/superadmin/activity",   icon: Activity,        labelKey: "superadmin.nav.activityUsage"      },
    { href: "/superadmin/billing",    icon: CreditCard,      labelKey: "superadmin.nav.billingPlans"       },
    { href: "/superadmin/system",     icon: Settings,        labelKey: "superadmin.nav.systemInsights"     },
  ];

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-60 bg-slate-900 text-white flex flex-col">
        <div className="px-4 py-5 border-b border-slate-700">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <p className="font-bold text-sm text-white">MBC System</p>
          </div>
          <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
            {t("superadmin.managementSupport")}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, icon: Icon, labelKey }) => {
            const isActive = pathname === href || pathname?.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-slate-700 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {t(labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-slate-700">
          <p className="text-[10px] text-slate-500 text-center">{t("superadmin.internalOnly")}</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
