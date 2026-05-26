"use client";

import { EmployeeMonitor } from "@/components/dashboard/EmployeeMonitor";
import { useLanguage } from "@/hooks/useLanguage";

export default function MonitorPage() {
  const { t } = useLanguage();
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">{t("sidebar.monitor")}</h1>
        <p className="text-sm text-slate-500 mt-1">{t("monitor.pageDesc")}</p>
      </div>
      <EmployeeMonitor />
    </div>
  );
}
