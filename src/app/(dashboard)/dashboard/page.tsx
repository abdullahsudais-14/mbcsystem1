"use client";

import { useAuth } from "@/hooks/useAuth";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { SupervisorDashboard } from "@/components/dashboard/SupervisorDashboard";
import { EmployeeDashboard } from "@/components/dashboard/EmployeeDashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/hooks/useLanguage";

export default function DashboardPage() {
  const { profile, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-8 text-slate-500">{t("dashboard.loadingProfile")}</div>;
  }

  if (profile.role === "super_admin" || profile.role === "admin" || profile.role === "accountant") {
    return <AdminDashboard />;
  }

  if (profile.role === "supervisor") {
    return <SupervisorDashboard />;
  }

  return <EmployeeDashboard />;
}
