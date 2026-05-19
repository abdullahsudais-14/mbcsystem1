import { Building2, Users, CreditCard, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-56 bg-purple-900 text-white flex flex-col">
        <div className="px-4 py-5 border-b border-purple-700">
          <p className="font-bold text-sm">MBC System Super Admin</p>
          <p className="text-xs text-purple-300 mt-0.5">Platform Management</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {[
            { href: "/superadmin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { href: "/superadmin/tenants", icon: Building2, label: "Tenants" },
            { href: "/superadmin/billing", icon: CreditCard, label: "Billing" },
          ].map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-purple-100 hover:bg-purple-800 transition-colors">
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
