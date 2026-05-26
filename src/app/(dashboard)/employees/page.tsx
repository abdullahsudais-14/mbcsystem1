"use client";

import { EmployeeList } from "@/components/employees/EmployeeList";
import { useLanguage } from "@/hooks/useLanguage";

export default function EmployeesPage() {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("employees.title")}</h1>
        <p className="text-sm text-slate-500">{t("employees.manageDesc")}</p>
      </div>
      <EmployeeList />
    </div>
  );
}
