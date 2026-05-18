import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InventoryList } from "@/components/inventory/InventoryList";
import { MaterialRequest } from "@/components/inventory/MaterialRequest";
import { LowStockAlert } from "@/components/inventory/LowStockAlert";
import { PlanGate } from "@/components/plan/PlanGate";

export const metadata = { title: "Inventory - BuildCore Pro" };

export default function InventoryPage() {
  return (
    <PlanGate requiredPlan="starter" feature="Inventory Management">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inventory</h1>
          <p className="text-sm text-slate-500">Manage materials and stock levels</p>
        </div>

        <LowStockAlert />

        <Tabs defaultValue="inventory">
          <TabsList>
            <TabsTrigger value="inventory">Materials</TabsTrigger>
            <TabsTrigger value="requests">Material Requests</TabsTrigger>
          </TabsList>
          <TabsContent value="inventory" className="mt-4">
            <InventoryList />
          </TabsContent>
          <TabsContent value="requests" className="mt-4">
            <MaterialRequest />
          </TabsContent>
        </Tabs>
      </div>
    </PlanGate>
  );
}
