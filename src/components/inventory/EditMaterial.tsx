"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { toast } from "sonner";
import type { Material, MaterialCategory } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Required"),
  code: z.string().optional(),
  unit: z.string().min(1, "Required"),
  unit_cost: z.coerce.number().min(0),
  min_quantity: z.coerce.number().min(0),
  category_id: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface EditMaterialProps {
  material: Material;
  categories: MaterialCategory[];
  onClose: () => void;
  onSuccess: () => void;
}

export function EditMaterial({ material, categories, onClose, onSuccess }: EditMaterialProps) {
  const supabase = useSupabase();
  const [loading, setLoading] = useState(false);
  const [categoryId, setCategoryId] = useState<string>(material.category_id ?? "none");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as unknown as Resolver<FormData>,
    defaultValues: {
      name: material.name,
      code: material.code || "",
      unit: material.unit,
      unit_cost: material.unit_cost,
      min_quantity: material.min_quantity,
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const { error } = await supabase
      .from("materials")
      .update({
        name: data.name,
        code: data.code || null,
        unit: data.unit,
        unit_cost: data.unit_cost,
        min_quantity: data.min_quantity,
        category_id: categoryId === "none" ? null : categoryId,
      })
      .eq("id", material.id);

    setLoading(false);
    if (error) { toast.error("Failed to update material"); return; }
    toast.success("Material updated!");
    onSuccess();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Material</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 col-span-2">
              <Label>Material Name *</Label>
              <Input {...register("name")} placeholder="Cement" />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Code</Label>
              <Input {...register("code")} placeholder="MAT001" />
            </div>
            <div className="space-y-1">
              <Label>Unit *</Label>
              <Input {...register("unit")} placeholder="bags, pcs, kg" />
              {errors.unit && <p className="text-xs text-red-500">{errors.unit.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Unit Cost</Label>
              <Input {...register("unit_cost")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Min Quantity</Label>
              <Input {...register("min_quantity")} type="number" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— No category —</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
