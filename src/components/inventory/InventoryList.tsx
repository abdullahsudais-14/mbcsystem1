"use client";

import { useEffect, useState } from "react";
import { Plus, Search, AlertTriangle, Package, MoreHorizontal, Pencil, Trash2, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { StockMovement } from "./StockMovement";
import { EditMaterial } from "./EditMaterial";
import { InventoryImport } from "./InventoryImport";
import { toast } from "sonner";
import type { Material, MaterialCategory } from "@/types";

export function InventoryList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showMovement, setShowMovement] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  const fetchMaterials = async () => {
    if (!tenantId) return;
    setLoading(true);
    let query = supabase.from("materials").select("*").eq("tenant_id", tenantId).eq("is_active", true).order("name");
    if (search) query = query.ilike("name", `%${search}%`);
    const { data } = await query;
    setMaterials((data || []) as Material[]);
    setLoading(false);
  };

  const fetchCategories = async () => {
    if (!tenantId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any).from("material_categories").select("*").eq("tenant_id", tenantId).order("name");
    if (data) setCategories(data as MaterialCategory[]);
  };

  useEffect(() => { fetchMaterials(); }, [tenantId, search]);
  useEffect(() => { fetchCategories(); }, [tenantId]);

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const handleAddStock = (material: Material) => {
    setSelectedMaterial(material);
    setShowMovement(true);
  };

  const handleEdit = (material: Material) => {
    setSelectedMaterial(material);
    setShowEdit(true);
  };

  const handleDeleteClick = (material: Material) => {
    setSelectedMaterial(material);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMaterial) return;
    setDeleting(true);
    const { error } = await supabase.from("materials").update({ is_active: false }).eq("id", selectedMaterial.id);
    setDeleting(false);
    if (error) { toast.error("Failed to delete material"); return; }
    toast.success("Material deleted");
    setShowDeleteConfirm(false);
    fetchMaterials();
  };

  const lowStockCount = materials.filter((m) => m.min_quantity > 0 && m.quantity <= m.min_quantity).length;

  return (
    <div className="space-y-4">
      {lowStockCount > 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-red-500" />
          <p className="text-sm text-red-700">
            <strong>{lowStockCount}</strong> items are below minimum stock level
          </p>
        </div>
      )}

      <div className="flex gap-3 items-center justify-between">
        <Input
          placeholder="Search materials..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        {(isAdmin() || isSupervisor()) && (
          <div className="flex items-center gap-2">
            <InventoryImport onSuccess={fetchMaterials} />
            <Button onClick={() => { setSelectedMaterial(null); setShowMovement(true); }} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Material
            </Button>
          </div>
        )}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Material</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Min Qty</TableHead>
              <TableHead>Unit Cost</TableHead>
              <TableHead>Total Value</TableHead>
              <TableHead>Stock Status</TableHead>
              {(isAdmin() || isSupervisor()) && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : materials.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center py-8 text-slate-500">No materials found</TableCell></TableRow>
            ) : materials.map((mat) => {
              const isLow = mat.min_quantity > 0 && mat.quantity <= mat.min_quantity;
              return (
                <TableRow key={mat.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-slate-400" />
                      <span className="font-medium text-sm">{mat.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {mat.category_id ? (
                      <Badge variant="outline" className="text-xs font-normal">{categoryMap[mat.category_id] ?? "—"}</Badge>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-sm font-mono text-slate-500">{mat.code || "—"}</TableCell>
                  <TableCell className="text-sm">{mat.unit}</TableCell>
                  <TableCell className={`font-semibold text-sm ${isLow ? "text-red-600" : "text-slate-900"}`}>
                    {mat.quantity}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{mat.min_quantity}</TableCell>
                  <TableCell className="text-sm">{formatCurrency(mat.unit_cost)}</TableCell>
                  <TableCell className="text-sm font-medium">{formatCurrency(mat.quantity * mat.unit_cost)}</TableCell>
                  <TableCell>
                    {isLow ? (
                      <Badge variant="destructive" className="text-xs gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Low Stock
                      </Badge>
                    ) : (
                      <Badge variant="success" className="text-xs">In Stock</Badge>
                    )}
                  </TableCell>
                  {(isAdmin() || isSupervisor()) && (
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleAddStock(mat)} className="gap-2">
                            <ArrowLeftRight className="h-4 w-4" />
                            Stock Movement
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(mat)} className="gap-2">
                            <Pencil className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteClick(mat)} className="gap-2 text-red-600 focus:text-red-600">
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {showMovement && (
        <StockMovement
          material={selectedMaterial}
          onClose={() => setShowMovement(false)}
          onSuccess={() => { setShowMovement(false); fetchMaterials(); }}
        />
      )}

      {showEdit && selectedMaterial && (
        <EditMaterial
          material={selectedMaterial}
          categories={categories}
          onClose={() => setShowEdit(false)}
          onSuccess={() => { setShowEdit(false); fetchMaterials(); }}
        />
      )}

      {showDeleteConfirm && selectedMaterial && (
        <Dialog open onOpenChange={() => setShowDeleteConfirm(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Material</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete <strong>{selectedMaterial.name}</strong>? This action cannot be undone.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
              <Button variant="destructive" loading={deleting} onClick={handleDeleteConfirm}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
