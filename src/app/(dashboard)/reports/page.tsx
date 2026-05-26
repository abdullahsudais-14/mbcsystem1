"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceReport } from "@/components/attendance/AttendanceReport";
import { useLanguage } from "@/hooks/useLanguage";

export default function ReportsPage() {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("reports.titleFull")}</h1>
        <p className="text-sm text-slate-500">{t("reports.manageDesc")}</p>
      </div>

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">{t("attendance.title")}</TabsTrigger>
          <TabsTrigger value="payroll">{t("payroll.title")}</TabsTrigger>
          <TabsTrigger value="inventory">{t("inventory.title")}</TabsTrigger>
          <TabsTrigger value="financial">{t("reports.financial")}</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance" className="mt-4">
          <AttendanceReport />
        </TabsContent>
        <TabsContent value="payroll" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>{t("reports.payrollComingSoon")}</p>
          </div>
        </TabsContent>
        <TabsContent value="inventory" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>{t("reports.inventoryComingSoon")}</p>
          </div>
        </TabsContent>
        <TabsContent value="financial" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>{t("reports.financialComingSoon")}</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
