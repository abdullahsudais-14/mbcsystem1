import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceList } from "@/components/finance/InvoiceList";
import { PaymentTracker } from "@/components/finance/PaymentTracker";
import { CashFlow } from "@/components/finance/CashFlow";
import { Ledger } from "@/components/finance/Ledger";
import { PlanGate } from "@/components/plan/PlanGate";

export const metadata = { title: "Finance - BuildCore Pro" };

export default function FinancePage() {
  return (
    <PlanGate requiredPlan="professional" feature="Finance & Invoicing">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Finance & Accounting</h1>
          <p className="text-sm text-slate-500">Invoices, payments, and financial reports</p>
        </div>

        <CashFlow />

        <Tabs defaultValue="invoices">
          <TabsList>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="ledger">Ledger</TabsTrigger>
          </TabsList>
          <TabsContent value="invoices" className="mt-4"><InvoiceList /></TabsContent>
          <TabsContent value="payments" className="mt-4"><PaymentTracker /></TabsContent>
          <TabsContent value="ledger" className="mt-4"><Ledger /></TabsContent>
        </Tabs>
      </div>
    </PlanGate>
  );
}
