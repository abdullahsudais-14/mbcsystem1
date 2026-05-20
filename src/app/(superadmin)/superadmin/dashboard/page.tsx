export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, DollarSign, TrendingUp } from "lucide-react";

async function getStats() {
  const supabase = await createAdminClient();
  const [tenants, profiles, activeSubs] = await Promise.all([
    supabase.from("tenants").select("id", { count: "exact" }),
    supabase.from("profiles").select("id", { count: "exact" }),
    supabase.from("tenants").select("id", { count: "exact" }).eq("subscription_status", "active").neq("subscription_plan", "trial"),
  ]);
  return {
    totalTenants: tenants.count || 0,
    totalUsers: profiles.count || 0,
    activeSubscriptions: activeSubs.count || 0,
  };
}

export default async function SuperAdminDashboard() {
  const stats = await getStats();

  const cards = [
    { title: "Total Tenants", value: stats.totalTenants, icon: Building2, color: "bg-purple-100 text-purple-600" },
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "bg-blue-100 text-blue-600" },
    { title: "Active Subscriptions", value: stats.activeSubscriptions, icon: DollarSign, color: "bg-green-100 text-green-600" },
    { title: "MRR (est.)", value: `$${(stats.activeSubscriptions * 99).toLocaleString()}`, icon: TrendingUp, color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-500">MBC System — SaaS Management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ title, value, icon: Icon, color }) => (
          <Card key={title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{title}</p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
