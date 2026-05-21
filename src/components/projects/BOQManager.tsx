"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { BOQItem } from "@/types";

interface BOQManagerProps {
  projectId: string;
}

export function BOQManager({ projectId }: BOQManagerProps) {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [items, setItems] = useState<BOQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState({ item_no: "", description: "", unit: "pcs", quantity: 0, unit_rate: 0, category: "" });

  const fetchItems = async () => {
    const { data } = await supabase.from("boq_items").select("*").eq("project_id", projectId).order("item_no");
    setItems((data || []) as BOQItem[]);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, [projectId]);

  const handleAdd = async () => {
    if (!tenantId || !newItem.description.trim()) return;
    const total = newItem.quantity * newItem.unit_rate;
    const { error } = await supabase.from("boq_items").insert({
      ...newItem,
      tenant_id: tenantId,
      project_id: projectId,
      total_amount: total,
    });
    if (error) toast.error("Failed");
    else { toast.success("Item added"); setNewItem({ item_no: "", description: "", unit: "pcs", quantity: 0, unit_rate: 0, category: "" }); fetchItems(); }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("boq_items").delete().eq("id", id);
    fetchItems();
  };

  const totalBOQ = items.reduce((sum, i) => sum + i.total_amount, 0);

  return (
    <div className="space-y-4">
      {(isAdmin() || isSupervisor()) && (
        <div className="flex gap-2 items-end flex-wrap">
          <Input placeholder="Item No" value={newItem.item_no} onChange={(e) => setNewItem(p => ({ ...p, item_no: e.target.value }))} className="w-20" />
          <Input placeholder="Description" value={newItem.description} onChange={(e) => setNewItem(p => ({ ...p, description: e.target.value }))} className="flex-1 min-w-32" />
          <Input placeholder="Unit" value={newItem.unit} onChange={(e) => setNewItem(p => ({ ...p, unit: e.target.value }))} className="w-20" />
          <Input type="number" placeholder="Qty" value={newItem.quantity || ""} onChange={(e) => setNewItem(p => ({ ...p, quantity: Number(e.target.value) }))} className="w-24" />
          <Input type="number" placeholder="Rate" step="0.01" value={newItem.unit_rate || ""} onChange={(e) => setNewItem(p => ({ ...p, unit_rate: Number(e.target.value) }))} className="w-28" />
          <Button onClick={handleAdd} className="gap-1"><Plus className="h-4 w-4" />Add</Button>
        </div>
      )}

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item #</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Actual</TableHead>
              {(isAdmin() || isSupervisor()) && <TableHead />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-sm font-mono">{item.item_no || "—"}</TableCell>
                <TableCell className="text-sm">{item.description}</TableCell>
                <TableCell className="text-sm">{item.unit}</TableCell>
                <TableCell className="text-right text-sm">{item.quantity}</TableCell>
                <TableCell className="text-right text-sm">{formatCurrency(item.unit_rate)}</TableCell>
                <TableCell className="text-right text-sm font-medium">{formatCurrency(item.total_amount)}</TableCell>
                <TableCell className="text-right text-sm text-slate-500">{formatCurrency(item.actual_amount)}</TableCell>
                {(isAdmin() || isSupervisor()) && (
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
            <TableRow className="bg-slate-50">
              <TableCell colSpan={5} className="font-semibold text-right">Total BOQ Value:</TableCell>
              <TableCell className="text-right font-bold text-orange-500">{formatCurrency(totalBOQ)}</TableCell>
              <TableCell colSpan={(isAdmin() || isSupervisor()) ? 2 : 1} />
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
