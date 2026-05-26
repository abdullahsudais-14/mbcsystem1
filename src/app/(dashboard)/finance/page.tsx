"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceList } from "@/components/finance/InvoiceList";
import { PaymentTracker } from "@/components/finance/PaymentTracker";
import { CashFlow } from "@/components/finance/CashFlow";
import { Ledger } from "@/components/finance/Ledger";
import { PlanGate } from "@/components/plan/PlanGate";
import { useLanguage } from "@/hooks/useLanguage";

export default function FinancePage() {
  const { t } = useLanguage();
  return (
    <PlanGate requiredPlan="professional" feature="Finance & Invoicing">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("finance.titleFull")}</h1>
          <p className="text-sm text-slate-500">{t("finance.manageDesc")}</p>
        </div>

        <CashFlow />

        <Tabs defaultValue="invoices">
          <TabsList>
            <TabsTrigger value="invoices">{t("finance.invoices")}</TabsTrigger>
            <TabsTrigger value="payments">{t("finance.payments")}</TabsTrigger>
            <TabsTrigger value="ledger">{t("finance.ledger")}</TabsTrigger>
          </TabsList>
          <TabsContent value="invoices" className="mt-4"><InvoiceList /></TabsContent>
          <TabsContent value="payments" className="mt-4"><PaymentTracker /></TabsContent>
          <TabsContent value="ledger" className="mt-4"><Ledger /></TabsContent>
        </Tabs>
      </div>
    </PlanGate>
  );
}
