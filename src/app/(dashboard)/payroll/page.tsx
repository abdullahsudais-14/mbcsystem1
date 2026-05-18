import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PayrollList } from "@/components/payroll/PayrollList";
import { SalaryCalculator } from "@/components/payroll/SalaryCalculator";
import { PlanGate } from "@/components/plan/PlanGate";

export const metadata = { title: "Payroll - BuildCore Pro" };

export default function PayrollPage() {
  return (
    <PlanGate requiredPlan="starter" feature="Payroll">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Payroll</h1>
          <p className="text-sm text-slate-500">Manage employee salaries and payments</p>
        </div>

        <Tabs defaultValue="payroll">
          <TabsList>
            <TabsTrigger value="payroll">Payroll Records</TabsTrigger>
            <TabsTrigger value="calculator">Salary Calculator</TabsTrigger>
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
