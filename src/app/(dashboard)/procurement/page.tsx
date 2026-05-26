"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PurchaseOrders } from "@/components/procurement/PurchaseOrders";
import { VendorManagement } from "@/components/procurement/VendorManagement";
import { GRNForm } from "@/components/procurement/GRNForm";
import { ApprovalWorkflow } from "@/components/procurement/ApprovalWorkflow";
import { PlanGate } from "@/components/plan/PlanGate";
import { useLanguage } from "@/hooks/useLanguage";

export default function ProcurementPage() {
  const { t } = useLanguage();
  return (
    <PlanGate requiredPlan="professional" feature="Procurement & Purchase Orders">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("procurement.title")}</h1>
          <p className="text-sm text-slate-500">{t("procurement.manageDesc")}</p>
        </div>

        <ApprovalWorkflow />

        <Tabs defaultValue="po">
          <TabsList>
            <TabsTrigger value="po">{t("procurement.purchaseOrders")}</TabsTrigger>
            <TabsTrigger value="vendors">{t("procurement.vendors")}</TabsTrigger>
            <TabsTrigger value="grn">{t("procurement.grnReceipts")}</TabsTrigger>
          </TabsList>
          <TabsContent value="po" className="mt-4"><PurchaseOrders /></TabsContent>
          <TabsContent value="vendors" className="mt-4"><VendorManagement /></TabsContent>
          <TabsContent value="grn" className="mt-4"><GRNForm /></TabsContent>
        </Tabs>
      </div>
    </PlanGate>
  );
}
