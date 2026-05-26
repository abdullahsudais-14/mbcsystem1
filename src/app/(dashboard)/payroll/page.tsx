"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PayrollList } from "@/components/payroll/PayrollList";
import { SalaryCalculator } from "@/components/payroll/SalaryCalculator";
import { PlanGate } from "@/components/plan/PlanGate";
import { useLanguage } from "@/hooks/useLanguage";

export default function PayrollPage() {
  const { t } = useLanguage();
  return (
    <PlanGate requiredPlan="starter" feature="Payroll">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("payroll.title")}</h1>
          <p className="text-sm text-slate-500">{t("payroll.manageDesc")}</p>
        </div>

        <Tabs defaultValue="payroll">
          <TabsList>
            <TabsTrigger value="payroll">{t("payroll.records")}</TabsTrigger>
            <TabsTrigger value="calculator">{t("payroll.calculator")}</TabsTrigger>
          </TabsList>
          <TabsContent value="payroll" className="mt-4">
            <PayrollList />
          </TabsContent>
          <TabsContent value="calculator" className="mt-4">
            <div className="max-w-md">
              <SalaryCalculator />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PlanGate>
  );
}
