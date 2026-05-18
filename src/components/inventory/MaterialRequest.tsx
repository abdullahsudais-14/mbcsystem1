"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus, Upload, FileSpreadsheet, FileImage, FileText,
  Loader2, X, AlertTriangle, Trash2, CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";
import type { ImportedRequestItem } from "@/app/api/inventory/request-import/route";

interface MRRecord {
  id: string;
  created_at: string;
  status: string;
  urgency: string;
  notes: string | null;
  sites: { name: string } | null;
  profiles: { full_name: string } | null;
}

interface Site { id: string; name: string; }
interface RequestItem extends ImportedRequestItem {
  _id: number;
  material_id?: string | null;
}

const ACCEPTED = ".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.webp";

const urgencyColor: Record<string, string> = {
  low: "secondary",
  normal: "info",
  high: "warning",
  urgent: "destructive",
};

export function MaterialRequest() {
  const supabase = useSupabase();
  const { tenantId, user } = useAuth();

  // List state
  const [requests, setRequests] = useState<MRRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [open, setOpen] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [siteId, setSiteId] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<RequestItem[]>([]);
  const [manualName, setManualName] = useState("");
  const [manualQty, setManualQty] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // File upload state
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const fetchRequests = async () => {
    if (!tenantId) return;
    const { data } = await supabase
      .from("material_requests")
      .select("*,sites(name),profiles(full_name)")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(50);
    setRequests((data || []) as unknown as MRRecord[]);
    setLoading(false);
  };

  const fetchSites = async () => {
    if (!tenantId) return;
    const { data } = await supabase.from("sites").select("id,name").eq("tenant_id", tenantId).order("name");
    setSites((data || []) as Site[]);
  };

  useEffect(() => { fetchRequests(); }, [tenantId]);

  const openDialog = () => {
    fetchSites();
    setSiteId("");
    setUrgency("normal");
    setNotes("");
    setItems([]);
    setManualName("");
    setManualQty("");
    setParseError(null);
    setOpen(true);
  };

  // ── Manual item add ───────────────────────────────────────────────────────
  const addManualItem = () => {
    const name = manualName.trim();
    const qty = parseFloat(manualQty);
    if (!name) { toast.error("Enter a material name"); return; }
    if (isNaN(qty) || qty <= 0) { toast.error("Enter a valid quantity"); return; }
    setItems((prev) => [...prev, { _id: Date.now(), material_name: name, quantity: qty }]);
    setManualName("");
    setManualQty("");
  };

  const removeItem = (id: number) => setItems((prev) => prev.filter((i) => i._id !== id));

  const updateQty = (id: number, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num) || num <= 0) return;
    setItems((prev) => prev.map((i) => i._id === id ? { ...i, quantity: num } : i));
  };

  // ── File parsing ──────────────────────────────────────────────────────────
  const parseFile = async (file: File) => {
    setParseError(null);
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/inventory/request-import", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok || data.error) { setParseError(data.error ?? "Failed to parse file"); return; }

      const parsed: ImportedRequestItem[] = data.items ?? [];
      if (parsed.length === 0) { setParseError("No items found in the file."); return; }

      // Resolve material IDs from names
      const names = parsed.map((p) => p.material_name.trim().toLowerCase());
      const { data: mats } = await supabase
        .from("materials")
        .select("id,name")
        .eq("tenant_id", tenantId ?? "")
        .in("name", parsed.map((p) => p.material_name.trim()));

      const matMap = new Map((mats ?? []).map((m) => [m.name.toLowerCase(), m.id]));

      setItems((prev) => [
        ...prev,
        ...parsed.map((p, i) => ({
          _id: Date.now() + i,
          material_name: p.material_name,
          quantity: p.quantity,
          unit: p.unit,
          notes: p.notes,
          material_id: matMap.get(p.material_name.trim().toLowerCase()) ?? null,
        })),
      ]);
      toast.success(`${parsed.length} item${parsed.length !== 1 ? "s" : ""} added from file`);
    } catch {
      setParseError("Network error. Please try again.");
    } finally {
      setParsing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleFile = (file: File | undefined) => { if (file) parseFile(file); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!tenantId) return;
    if (items.length === 0) { toast.error("Add at least one material item"); return; }

    setSubmitting(true);
    try {
      // Resolve any still-unresolved material IDs
      const unresolvedNames = items
        .filter((i) => i.material_id === undefined)
        .map((i) => i.material_name.trim());

      let extraMatMap = new Map<string, string>();
      if (unresolvedNames.length > 0) {
        const { data: mats } = await supabase
          .from("materials")
          .select("id,name")
          .eq("tenant_id", tenantId)
          .in("name", unresolvedNames);
        extraMatMap = new Map((mats ?? []).map((m) => [m.name.toLowerCase(), m.id]));
      }

      // Create the request
      const { data: req, error: reqErr } = await supabase
        .from("material_requests")
        .insert({
          tenant_id: tenantId,
          site_id: siteId || null,
          requested_by: user?.id ?? null,
          urgency: urgency as "low" | "normal" | "high" | "urgent",
          notes: notes || null,
          status: "pending" as const,
        })
        .select("id")
        .single();

      if (reqErr || !req) throw new Error(reqErr?.message ?? "Failed to create request");

      // Insert items — cast to any since material_request_items is not in generated types
      const requestItems = items.map((item) => ({
        request_id: req.id,
        material_id:
          item.material_id ??
          extraMatMap.get(item.material_name.trim().toLowerCase()) ??
          null,
        quantity_requested: item.quantity,
        notes: item.notes || null,
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: itemsErr } = await (supabase as any)
        .from("material_request_items")
        .insert(requestItems);

      if (itemsErr) throw new Error(itemsErr.message);

      toast.success("Material request submitted");
      setOpen(false);
      fetchRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: string) => {
    await supabase.from("material_requests").update({ status: "approved" }).eq("id", id);
    toast.success("Request approved");
    fetchRequests();
  };

  const { isAdmin, isSupervisor } = useAuth();

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex items-center justify-end">
        <Button className="gap-2 bg-orange-500 hover:bg-orange-600 text-white" onClick={openDialog}>
          <Plus className="h-4 w-4" />
          New Request
        </Button>
      </div>

      {/* Requests table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Site</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Notes</TableHead>
              {(isAdmin() || isSupervisor()) && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-10 w-10 text-slate-200" />
                    <p>No material requests yet</p>
                    <Button size="sm" variant="outline" className="mt-1 gap-1" onClick={openDialog}>
                      <Plus className="h-3 w-3" /> Create First Request
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : requests.map((req) => (
              <TableRow key={req.id}>
                <TableCell className="text-sm">{formatDate(req.created_at)}</TableCell>
                <TableCell className="text-sm">{req.profiles?.full_name || "—"}</TableCell>
                <TableCell className="text-sm">{req.sites?.name || "—"}</TableCell>
                <TableCell>
                  <Badge variant={(urgencyColor[req.urgency] || "secondary") as "secondary" | "info" | "warning" | "destructive"} className="capitalize text-xs">
                    {req.urgency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(req.status)}`}>
                    {req.status}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-500 max-w-32 truncate">{req.notes || "—"}</TableCell>
                {(isAdmin() || isSupervisor()) && (
                  <TableCell>
                    {req.status === "pending" && (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(req.id)} className="h-7 text-xs">
                        Approve
                      </Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* ── New Request Dialog ─────────────────────────────────────────────── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              New Material Request
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Request header fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">Site</Label>
                <Select value={siteId} onValueChange={setSiteId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select site (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {sites.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">Urgency</Label>
                <Select value={urgency} onValueChange={setUrgency}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">Notes</Label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Purpose or additional details…"
                />
              </div>
            </div>

            {/* ── Items section ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Material Items</p>
                <span className="text-xs text-slate-400">{items.length} item{items.length !== 1 ? "s" : ""}</span>
              </div>

              {/* File upload zone */}
              <div
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                  dragging ? "border-orange-400 bg-orange-50" : "border-slate-200 hover:border-orange-300 hover:bg-orange-50/40"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED}
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {parsing ? (
                  <div className="flex items-center justify-center gap-2 py-2">
                    <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
                    <span className="text-sm text-slate-500">Reading file…</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center gap-2 mb-2">
                      <FileSpreadsheet className="h-6 w-6 text-green-500" />
                      <FileText className="h-6 w-6 text-red-400" />
                      <FileImage className="h-6 w-6 text-blue-400" />
                    </div>
                    <p className="text-xs font-medium text-slate-600">
                      <Upload className="h-3 w-3 inline mr-1" />
                      Upload Excel, CSV, PDF or Image to auto-fill items
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Drop here or click to browse</p>
                  </>
                )}
              </div>

              {parseError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  {parseError}
                </div>
              )}

              {/* Manual add row */}
              <div className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs text-slate-500">Material Name</Label>
                  <Input
                    placeholder="e.g. Cement OPC"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addManualItem(); } }}
                  />
                </div>
                <div className="w-28 space-y-1">
                  <Label className="text-xs text-slate-500">Qty</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0"
                    value={manualQty}
                    onChange={(e) => setManualQty(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addManualItem(); } }}
                  />
                </div>
                <Button type="button" variant="outline" onClick={addManualItem} className="gap-1">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>

              {/* Items table */}
              {items.length > 0 && (
                <div className="border rounded-lg overflow-auto max-h-52">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium text-slate-500">Material</th>
                        <th className="text-right px-3 py-2 font-medium text-slate-500">Qty</th>
                        <th className="px-3 py-2 font-medium text-slate-500">Match</th>
                        <th className="px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item) => (
                        <tr key={item._id}>
                          <td className="px-3 py-2 font-medium text-slate-800">{item.material_name}</td>
                          <td className="px-3 py-2 text-right">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              defaultValue={item.quantity}
                              onBlur={(e) => updateQty(item._id, e.target.value)}
                              className="w-20 text-right border border-slate-200 rounded px-1.5 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-300"
                            />
                          </td>
                          <td className="px-3 py-2">
                            {item.material_id ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="h-3 w-3" /> Found
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">Not in stock</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button onClick={() => removeItem(item._id)} className="text-slate-300 hover:text-red-500 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white gap-2"
              disabled={submitting || items.length === 0}
              onClick={handleSubmit}
            >
              {submitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
              ) : (
                `Submit Request (${items.length} item${items.length !== 1 ? "s" : ""})`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
