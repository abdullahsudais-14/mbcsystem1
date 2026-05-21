"use client";

import { useRef, useState } from "react";
import {
  Upload, FileSpreadsheet, FileImage, FileText,
  CheckCircle, XCircle, Loader2, X, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import type { ImportedPO } from "@/app/api/procurement/po-import/route";

interface ProcurementImportProps {
  onSuccess: () => void;
}

type ReviewRow = ImportedPO & {
  _id: number;
  _status?: "success" | "error" | "duplicate";
  _error?: string;
};

const ACCEPTED = ".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.webp";

export function ProcurementImport({ onSuccess }: ProcurementImportProps) {
  const supabase = useSupabase();
  const { tenantId, profile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [successCount, setSuccessCount] = useState(0);

  const reset = () => {
    setRows([]);
    setParseError(null);
    setDone(false);
    setSuccessCount(0);
    setParsing(false);
    setImporting(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleClose = () => { setOpen(false); reset(); };

  const parseFile = async (file: File) => {
    setParseError(null);
    setRows([]);
    setDone(false);
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/procurement/po-import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || data.error) { setParseError(data.error ?? "Failed to parse file"); return; }
      const parsed: ImportedPO[] = data.pos ?? [];
      if (parsed.length === 0) { setParseError("No purchase order records found in the file."); return; }
      setRows(parsed.map((p, i) => ({ ...p, _id: i })));
    } catch {
      setParseError("Network error. Please try again.");
    } finally {
      setParsing(false);
    }
  };

  const handleFile = (file: File | undefined) => { if (file) parseFile(file); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); };

  const handleImport = async () => {
    if (!tenantId || rows.length === 0) return;
    setImporting(true);

    // Pre-load vendors and sites for this tenant
    const [{ data: vendors }, { data: sites }] = await Promise.all([
      supabase.from("vendors").select("id,name").eq("tenant_id", tenantId),
      supabase.from("sites").select("id,name").eq("tenant_id", tenantId),
    ]);
    const vendorMap = new Map((vendors ?? []).map((v) => [v.name.toLowerCase().trim(), v.id]));
    const siteMap = new Map((sites ?? []).map((s) => [s.name.toLowerCase().trim(), s.id]));

    let ok = 0;
    const updated = [...rows];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];

      // Resolve or create vendor
      const vendorKey = r.vendor_name.toLowerCase().trim();
      let vendorId = vendorMap.get(vendorKey);

      if (!vendorId) {
        const { data: newVendor, error: vErr } = await supabase
          .from("vendors")
          .insert({ tenant_id: tenantId, name: r.vendor_name.trim(), phone: "", is_active: true })
          .select("id")
          .single();
        if (vErr || !newVendor) {
          updated[i] = { ...r, _status: "error", _error: `Vendor error: ${vErr?.message ?? "unknown"}` };
          continue;
        }
        vendorId = newVendor.id;
        vendorMap.set(vendorKey, vendorId);
      }

      // Resolve site (optional)
      const siteId = r.site_name ? (siteMap.get(r.site_name.toLowerCase().trim()) ?? null) : null;

      // Generate PO number if not provided
      const poNumber = r.po_number?.trim() || `PO-${Date.now()}-${i}`;

      const payload = {
        tenant_id: tenantId,
        vendor_id: vendorId,
        site_id: siteId,
        po_number: poNumber,
        order_date: r.order_date ?? new Date().toISOString().split("T")[0],
        subtotal: r.total_amount ?? 0,
        tax_amount: 0,
        discount_amount: 0,
        total_amount: r.total_amount ?? 0,
        paid_amount: 0,
        status: "draft" as const,
        notes: r.notes ?? null,
        created_by: profile?.id ?? null,
      };

      const { error } = await supabase.from("purchase_orders").insert(payload);
      if (error) {
        updated[i] = { ...r, _status: "error", _error: error.message };
      } else {
        updated[i] = { ...r, _status: "success" };
        ok++;
      }
    }

    setRows(updated);
    setSuccessCount(ok);
    setDone(true);
    setImporting(false);

    if (ok > 0) {
      toast.success(`${ok} purchase order${ok !== 1 ? "s" : ""} imported`);
      onSuccess();
    }
  };

  const fileIcon = (name: string) => {
    if (/\.(xlsx|xls|csv)$/i.test(name)) return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
    if (/\.pdf$/i.test(name)) return <FileText className="h-5 w-5 text-red-500" />;
    return <FileImage className="h-5 w-5 text-blue-500" />;
  };
  void fileIcon;

  return (
    <>
      <Button
        variant="outline"
        className="gap-2 border-slate-300"
        onClick={() => setOpen(true)}
      >
        <Upload className="h-4 w-4" />
        Import POs
      </Button>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-orange-500" />
              Import Purchase Orders
            </DialogTitle>
            <p className="text-sm text-slate-500 mt-1">
              Upload Excel, CSV, PDF, or an image containing purchase order data.
              Vendors will be created automatically if not found.
            </p>
          </DialogHeader>

          {/* Drop zone */}
          {rows.length === 0 && !parsing && (
            <div
              className={`mt-2 border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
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
              <div className="flex justify-center gap-3 mb-3">
                <FileSpreadsheet className="h-8 w-8 text-green-500" />
                <FileText className="h-8 w-8 text-red-400" />
                <FileImage className="h-8 w-8 text-blue-400" />
              </div>
              <p className="text-sm font-medium text-slate-700">
                Drop your file here or <span className="text-orange-500 underline">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Excel (.xlsx, .xls), CSV, PDF, PNG, JPG — max 20 MB
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-slate-500">
                {["vendor", "po number", "date", "total", "site", "notes"].map((f) => (
                  <Badge key={f} variant="secondary" className="font-mono">{f}</Badge>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-2">Columns are auto-detected — any order works</p>
            </div>
          )}

          {/* Parsing spinner */}
          {parsing && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
              <p className="text-sm text-slate-500">Reading file…</p>
            </div>
          )}

          {/* Parse error */}
          {parseError && (
            <div className="mt-2 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Could not read file</p>
                <p className="mt-0.5">{parseError}</p>
                <button
                  className="mt-2 text-xs underline text-red-500"
                  onClick={() => { setParseError(null); fileRef.current?.click(); }}
                >
                  Try another file
                </button>
              </div>
            </div>
          )}

          {/* Review table */}
          {rows.length > 0 && (
            <div className="mt-2 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">
                  {done ? "Import complete" : `Review ${rows.length} purchase order${rows.length !== 1 ? "s" : ""}`}
                </p>
                {!done && (
                  <button
                    className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
                    onClick={() => { reset(); fileRef.current?.click(); }}
                  >
                    <X className="h-3 w-3" /> Change file
                  </button>
                )}
                {done && (
                  <Badge className="bg-green-100 text-green-700">
                    {successCount}/{rows.length} imported
                  </Badge>
                )}
              </div>

              <div className="border rounded-lg overflow-auto max-h-72">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Vendor</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">PO Number</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Date</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Site</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">Total</th>
                      {done && <th className="px-3 py-2 font-medium text-slate-500">Status</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr
                        key={r._id}
                        className={
                          r._status === "success" ? "bg-green-50"
                          : r._status === "error" ? "bg-red-50"
                          : ""
                        }
                      >
                        <td className="px-3 py-2 font-medium text-slate-800">{r.vendor_name}</td>
                        <td className="px-3 py-2 font-mono text-slate-500">{r.po_number || "—"}</td>
                        <td className="px-3 py-2 text-slate-600">{r.order_date || "—"}</td>
                        <td className="px-3 py-2 text-slate-500">{r.site_name || "—"}</td>
                        <td className="px-3 py-2 text-right font-medium">
                          {r.total_amount != null ? formatCurrency(r.total_amount) : "—"}
                        </td>
                        {done && (
                          <td className="px-3 py-2">
                            {r._status === "success" ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="h-4 w-4" /> Imported
                              </span>
                            ) : r._status === "error" ? (
                              <span className="flex items-center gap-1 text-red-600">
                                <XCircle className="h-4 w-4 flex-shrink-0" />
                                <span className="truncate max-w-[140px]" title={r._error}>{r._error}</span>
                              </span>
                            ) : null}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!done && (
                <p className="text-xs text-slate-400">
                  All POs will be created as <strong>Draft</strong>. Vendors not in the system will be created automatically.
                </p>
              )}
            </div>
          )}

          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={handleClose}>
              {done ? "Close" : "Cancel"}
            </Button>
            {rows.length > 0 && !done && (
              <Button
                className="bg-orange-500 hover:bg-orange-600 text-white gap-2"
                disabled={importing}
                onClick={handleImport}
              >
                {importing ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Importing…</>
                ) : (
                  `Import ${rows.length} PO${rows.length !== 1 ? "s" : ""}`
                )}
              </Button>
            )}
            {done && successCount > 0 && (
              <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={handleClose}>
                Done
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
