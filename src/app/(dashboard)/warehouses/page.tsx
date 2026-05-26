"use client";

import { useEffect, useState } from "react";
import { Plus, Warehouse as WarehouseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { PlanGate } from "@/components/plan/PlanGate";
import { toast } from "sonner";
import type { Warehouse } from "@/types";
import { useLanguage } from "@/hooks/useLanguage";

export default function WarehousesPage() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const { t } = useLanguage();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", location: "" });

  const fetchWarehouses = async () => {
    if (!tenantId) return;
    const { data } = await supabase.from("warehouses").select("*").eq("tenant_id", tenantId).eq("is_active", true).order("name");
    setWarehouses((data || []) as Warehouse[]);
    setLoading(false);
  };

  useEffect(() => { fetchWarehouses(); }, [tenantId]);

  const handleAdd = async () => {
    if (!tenantId || !form.name.trim()) return;
    const { error } = await supabase.from("warehouses").insert({ ...form, tenant_id: tenantId, is_active: true });
    if (error) toast.error(t("errors.saveFailed") + ": " + error.message);
    else { toast.success(t("warehouses.add")); setShowForm(false); setForm({ name: "", location: "" }); fetchWarehouses(); }
  };

  return (
    <PlanGate requiredPlan="starter" feature="Warehouses">
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("warehouses.title")}</h1>
          <p className="text-sm text-slate-500">{t("warehouses.manageDesc")}</p>
        </div>
        {isAdmin() && (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            {t("warehouses.add")}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {warehouses.map((wh) => (
          <Card key={wh.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <WarehouseIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{wh.name}</h3>
                  <p className="text-xs text-slate-400">{wh.location || t("warehouses.noLocation")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && warehouses.length === 0 && (
          <div className="col-span-3 text-center py-12">
            <WarehouseIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">{t("warehouses.empty")}</p>
          </div>
        )}
      </div>

      {showForm && (
        <Dialog open onOpenChange={() => setShowForm(false)}>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("warehouses.addTitle")}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>{t("warehouses.name")} *</Label>
                <Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Main Warehouse" />
              </div>
              <div className="space-y-1">
                <Label>{t("sites.location")}</Label>
                <Input value={form.location} onChange={(e) => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Industrial Area, Block 5" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowForm(false)}>{t("common.cancel")}</Button>
              <Button onClick={handleAdd}>{t("warehouses.add")}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </PlanGate>
  );
}
