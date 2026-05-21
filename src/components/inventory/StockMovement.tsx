"use client";

import { useState, useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Material, Warehouse } from "@/types";

const schema = z.object({
  material_name: z.string().min(1, "Required"),
  material_code: z.string().optional(),
  unit: z.string().min(1, "Required"),
  unit_cost: z.coerce.number().min(0),
  min_quantity: z.coerce.number().min(0),
  warehouse_id: z.string().optional(),
  type: z.enum(["stock_in", "stock_out", "transfer", "damage", "return", "adjustment"]),
  quantity: z.coerce.number().min(0.01, "Quantity must be > 0"),
  reference_no: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface StockMovementProps {
  material?: Material | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function StockMovement({ material, onClose, onSuccess }: StockMovementProps) {
  const supabase = useSupabase();
  const { tenantId, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const isNew = !material;

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as unknown as Resolver<FormData>,
    defaultValues: {
      material_name: material?.name || "",
      material_code: material?.code || "",
      unit: material?.unit || "pcs",
      unit_cost: material?.unit_cost || 0,
      min_quantity: material?.min_quantity || 0,
      warehouse_id: material?.warehouse_id || "",
      type: "stock_in",
      quantity: 0,
    },
  });

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("warehouses").select("*").eq("tenant_id", tenantId).eq("is_active", true)
      .then(({ data }) => { if (data) setWarehouses(data as Warehouse[]); });
  }, [tenantId, supabase]);

  const onSubmit = async (data: FormData) => {
    if (!tenantId) return;
    setLoading(true);

    let materialId = material?.id;

    if (isNew) {
      const { data: newMat, error } = await supabase.from("materials").insert({
        tenant_id: tenantId,
        name: data.material_name,
        code: data.material_code || null,
        unit: data.unit,
        unit_cost: data.unit_cost,
        min_quantity: data.min_quantity,
        warehouse_id: data.warehouse_id || null,
        quantity: 0,
        is_active: true,
      }).select().single();

      if (error) { toast.error("Failed to create material"); setLoading(false); return; }
      materialId = newMat.id;
    }

    if (!materialId) { setLoading(false); return; }

    // Stock movement
    await supabase.from("stock_movements").insert({
      tenant_id: tenantId,
      material_id: materialId,
      warehouse_id: data.warehouse_id || null,
      type: data.type,
      quantity: data.quantity,
      unit_cost: data.unit_cost,
      reference_no: data.reference_no || null,
      notes: data.notes || null,
      created_by: profile?.id,
    });

    // Update material quantity
    const qtyChange = ["stock_in", "return"].includes(data.type) ? data.quantity
      : ["stock_out", "damage"].includes(data.type) ? -data.quantity : 0;

    if (qtyChange !== 0) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any).rpc("increment_material_quantity", { material_id: materialId, delta: qtyChange });
      } catch {
        const { data: current } = await supabase.from("materials").select("quantity").eq("id", materialId!).single();
        await supabase.from("materials").update({ quantity: Math.max(0, (current?.quantity || 0) + qtyChange) }).eq("id", materialId!);
      }
    }

    setLoading(false);
    toast.success(isNew ? "Material added!" : "Stock updated!");
    onSuccess();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isNew ? "Add New Material" : `Stock Movement — ${material?.name}`}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {isNew && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Material Name *</Label>
                  <Input {...register("material_name")} placeholder="Cement" />
                  {errors.material_name && <p className="text-xs text-red-500">{errors.material_name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Code</Label>
                  <Input {...register("material_code")} placeholder="MAT001" />
                </div>
                <div className="space-y-1">
                  <Label>Unit *</Label>
                  <Input {...register("unit")} placeholder="bags, pcs, kg" />
                </div>
                <div className="space-y-1">
                  <Label>Unit Cost</Label>
                  <Input {...register("unit_cost")} type="number" step="0.01" />
                </div>
                <div className="space-y-1">
                  <Label>Min Quantity</Label>
                  <Input {...register("min_quantity")} type="number" />
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Movement Type *</Label>
              <Select onValueChange={(v) => setValue("type", v as FormData["type"])} defaultValue="stock_in">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock_in">Stock In</SelectItem>
                  <SelectItem value="stock_out">Stock Out</SelectItem>
                  <SelectItem value="damage">Damage/Loss</SelectItem>
                  <SelectItem value="return">Return</SelectItem>
                  <SelectItem value="adjustment">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Quantity *</Label>
              <Input {...register("quantity")} type="number" step="0.01" />
              {errors.quantity && <p className="text-xs text-red-500">{errors.quantity.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Warehouse</Label>
              <Select onValueChange={(v) => setValue("warehouse_id", v)} defaultValue={material?.warehouse_id || ""}>
                <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                <SelectContent>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Reference No</Label>
              <Input {...register("reference_no")} placeholder="PO-001" />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Notes</Label>
            <Textarea {...register("notes")} placeholder="Additional notes..." rows={2} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>{isNew ? "Add Material" : "Save Movement"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
