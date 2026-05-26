import {
  Building2, CreditCard, LayoutDashboard, BarChart3,
  Users, Activity, ShieldCheck, Settings,
} from "lucide-react";
import Link from "next/link";

const NAV = [
  { href: "/superadmin/dashboard",  icon: LayoutDashboard, label: "Overview"            },
  { href: "/superadmin/tenants",    icon: Building2,       label: "Companies"           },
  { href: "/superadmin/employees",  icon: Users,           label: "Employee Analytics"  },
  { href: "/superadmin/analytics",  icon: BarChart3,       label: "Platform Analytics"  },
  { href: "/superadmin/activity",   icon: Activity,        label: "Activity & Usage"    },
  { href: "/superadmin/billing",    icon: CreditCard,      label: "Billing & Plans"     },
  { href: "/superadmin/system",     icon: Settings,        label: "System Insights"     },
];

export default function ManagementSupportLayout({ children }: { children: React.ReactNode }) {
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
            Management &amp; Support
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-slate-700">
          <p className="text-[10px] text-slate-500 text-center">Internal Team Only</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
