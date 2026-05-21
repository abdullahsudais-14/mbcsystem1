"use client";

import { useEffect, useState } from "react";
import {
  Plus, Search, AlertTriangle, Package, MoreHorizontal, Pencil, Trash2,
  ArrowLeftRight, Filter, SlidersHorizontal, Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { exportToCsv } from "@/lib/csvExport";
import type { Material, MaterialCategory } from "@/types";

export function InventoryList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [filtered, setFiltered] = useState<Material[]>([]);
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [showMovement, setShowMovement] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  const fetchMaterials = async () => {
    if (!tenantId) return;
    setLoading(true);
    const { data } = await supabase
      .from("materials")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("is_active", true)
      .order("name");
    setMaterials((data || []) as Material[]);
    setLoading(false);
  };

  const fetchCategories = async () => {
    if (!tenantId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any).from("material_categories").select("*").eq("tenant_id", tenantId).order("name");
    if (data) setCategories(data as MaterialCategory[]);
  };

  useEffect(() => { fetchMaterials(); }, [tenantId]);
  useEffect(() => { fetchCategories(); }, [tenantId]);

  // ── Apply filters ─────────────────────────────────────────────
  useEffect(() => {
    let result = materials;

    if (search) {
      result = result.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (categoryFilter !== "all") {
      result = result.filter((m) => m.category_id === categoryFilter);
    }
    if (stockFilter === "low") {
      result = result.filter((m) => m.min_quantity > 0 && m.quantity <= m.min_quantity);
    } else if (stockFilter === "ok") {
      result = result.filter((m) => !(m.min_quantity > 0 && m.quantity <= m.min_quantity));
    }

    setFiltered(result);
  }, [materials, search, categoryFilter, stockFilter]);

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const handleAddStock = (material: Material) => { setSelectedMaterial(material); setShowMovement(true); };
  const handleEdit    = (material: Material) => { setSelectedMaterial(material); setShowEdit(true); };
  const handleDeleteClick = (material: Material) => { setSelectedMaterial(material); setShowDeleteConfirm(true); };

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
  const totalValue    = filtered.reduce((s, m) => s + m.quantity * m.unit_cost, 0);

  const handleExport = () => {
    exportToCsv(`inventory_${new Date().toISOString().split("T")[0]}`, filtered.map((m) => ({
      "Name":         m.name,
      "Category":     m.category_id ? (categoryMap[m.category_id] ?? "") : "",
      "Code":         m.code ?? "",
      "Unit":         m.unit,
      "Quantity":     m.quantity,
      "Min Quantity": m.min_quantity,
      "Unit Cost":    m.unit_cost,
      "Total Value":  m.quantity * m.unit_cost,
      "Stock Status": m.min_quantity > 0 && m.quantity <= m.min_quantity ? "Low Stock" : "In Stock",
    })));
  };

  return (
    <div className="space-y-4">

      {/* ── Low stock alert ─────────────────────────────────────── */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl">
          <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">
            <strong>{lowStockCount}</strong> item{lowStockCount > 1 ? "s are" : " is"} below minimum stock level
          </p>
        </div>
      )}

      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        {/* Left: search + filters */}
        <div className="flex gap-2 items-center flex-wrap">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 w-52 text-sm border-slate-200"
            />
          </div>

          {/* Category filter */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-8 w-36 text-xs border-slate-200">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Stock status filter */}
          <Select value={stockFilter} onValueChange={setStockFilter}>
            <SelectTrigger className="h-8 w-32 text-xs border-slate-200">
              <SelectValue placeholder="Stock Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stock</SelectItem>
              <SelectItem value="ok">In Stock</SelectItem>
              <SelectItem value="low">Low Stock</SelectItem>
            </SelectContent>
          </Select>

          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </Button>
          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sort
          </Button>
        </div>

        {/* Right: summary + actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 whitespace-nowrap">
            {filtered.length} item{filtered.length !== 1 ? "s" : ""} · Total value:{" "}
            <strong className="text-slate-600">{formatCurrency(totalValue)}</strong>
          </span>

          {(isAdmin() || isSupervisor()) && (
            <>
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500" onClick={handleExport}>
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
              <InventoryImport onSuccess={fetchMaterials} />
              <Button
                size="sm"
                onClick={() => { setSelectedMaterial(null); setShowMovement(true); }}
                className="h-8 gap-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Material
              </Button>
            </>
          )}
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────── */}
      <Card className="border-slate-100">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Material</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Category</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Code</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Unit</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Qty</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Min Qty</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Unit Cost</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Total Value</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Status</TableHead>
              {(isAdmin() || isSupervisor()) && (
                <TableHead className="text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center py-10 text-slate-400 text-sm">Loading...</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center py-10 text-slate-400 text-sm">No materials found</TableCell></TableRow>
            ) : filtered.map((mat) => {
              const isLow = mat.min_quantity > 0 && mat.quantity <= mat.min_quantity;
              return (
                <TableRow key={mat.id} className="hover:bg-slate-50/60 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <Package className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <span className="font-medium text-sm text-slate-800">{mat.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {mat.category_id ? (
                      <Badge variant="outline" className="text-xs font-normal border-slate-200">
                        {categoryMap[mat.category_id] ?? "—"}
                      </Badge>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-400">{mat.code || "—"}</TableCell>
                  <TableCell className="text-sm text-slate-600">{mat.unit}</TableCell>
                  <TableCell className={`font-semibold text-sm ${isLow ? "text-red-500" : "text-slate-800"}`}>
                    {mat.quantity}
                  </TableCell>
                  <TableCell className="text-sm text-slate-400">{mat.min_quantity}</TableCell>
                  <TableCell className="text-sm text-slate-600">{formatCurrency(mat.unit_cost)}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-700">{formatCurrency(mat.quantity * mat.unit_cost)}</TableCell>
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
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-slate-400">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          <DropdownMenuItem onClick={() => handleAddStock(mat)} className="gap-2 text-xs">
                            <ArrowLeftRight className="h-3.5 w-3.5" /> Stock Movement
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(mat)} className="gap-2 text-xs">
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteClick(mat)} className="gap-2 text-xs text-red-600 focus:text-red-600">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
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
              Are you sure you want to delete <strong>{selectedMaterial.name}</strong>? This cannot be undone.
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
