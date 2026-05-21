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
import type { ImportedMaterial } from "@/app/api/inventory/import/route";

interface InventoryImportProps {
  onSuccess: () => void;
}

type ReviewRow = ImportedMaterial & { _id: number; _status?: "success" | "error" | "duplicate"; _error?: string };

const ACCEPTED = ".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.webp";

export function InventoryImport({ onSuccess }: InventoryImportProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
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

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  const parseFile = async (file: File) => {
    setParseError(null);
    setRows([]);
    setDone(false);
    setParsing(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/inventory/import", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok || data.error) {
        setParseError(data.error ?? "Failed to parse file");
        return;
      }

      const parsed: ImportedMaterial[] = data.materials ?? [];
      if (parsed.length === 0) {
        setParseError("No material records found in the file.");
        return;
      }
      setRows(parsed.map((m, i) => ({ ...m, _id: i })));
    } catch {
      setParseError("Network error. Please try again.");
    } finally {
      setParsing(false);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    parseFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleImport = async () => {
    if (!tenantId || rows.length === 0) return;
    setImporting(true);

    // Fetch existing material names for this tenant once
    const { data: existing } = await supabase
      .from("materials")
      .select("id, name")
      .eq("tenant_id", tenantId);
    const existingMap = new Map((existing ?? []).map((m) => [m.name.toLowerCase().trim(), m.id]));

    let ok = 0;
    const updated = [...rows];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const name = r.name.trim();
      const payload = {
        tenant_id: tenantId,
        name,
        code: r.code?.trim() || null,
        description: r.description?.trim() || null,
        unit: r.unit?.trim() || "pcs",
        quantity: r.quantity ?? 0,
        min_quantity: r.min_quantity ?? 0,
        unit_cost: r.unit_cost ?? 0,
        is_active: true,
      };

      const existingId = existingMap.get(name.toLowerCase());
      let error;

      if (existingId) {
        ({ error } = await supabase
          .from("materials")
          .update(payload)
          .eq("id", existingId));
      } else {
        ({ error } = await supabase.from("materials").insert(payload));
      }

      if (error) {
        updated[i] = { ...r, _status: "error", _error: error.message };
      } else {
        updated[i] = { ...r, _status: existingId ? "duplicate" : "success" };
        ok++;
      }
    }

    setRows(updated);
    setSuccessCount(ok);
    setDone(true);
    setImporting(false);

    if (ok > 0) {
      toast.success(`${ok} material${ok !== 1 ? "s" : ""} imported/updated`);
      onSuccess();
    }
  };

  const fileIcon = (name: string) => {
    if (/\.(xlsx|xls|csv)$/i.test(name)) return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
    if (/\.pdf$/i.test(name)) return <FileText className="h-5 w-5 text-red-500" />;
    return <FileImage className="h-5 w-5 text-blue-500" />;
  };

  return (
    <>
      <Button
        variant="outline"
        className="gap-2 border-slate-300"
        onClick={() => setOpen(true)}
      >
        <Upload className="h-4 w-4" />
        Import
      </Button>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-orange-500" />
              Import Inventory
            </DialogTitle>
            <p className="text-sm text-slate-500 mt-1">
              Upload Excel, CSV, PDF, or an image of your inventory/stock list.
              Existing materials with the same name will be updated.
            </p>
          </DialogHeader>

          {/* Drop zone — shown when no rows yet */}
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
                {["name", "code", "unit", "qty", "min qty", "unit cost", "description"].map((f) => (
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
                  {done ? "Import complete" : `Review ${rows.length} material${rows.length !== 1 ? "s" : ""}`}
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
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Code</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Unit</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">Qty</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">Min Qty</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">Unit Cost</th>
                      {done && <th className="px-3 py-2 font-medium text-slate-500">Status</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr
                        key={r._id}
                        className={
                          r._status === "success"
                            ? "bg-green-50"
                            : r._status === "error"
                            ? "bg-red-50"
                            : ""
                        }
                      >
                        <td className="px-3 py-2 font-medium text-slate-800">{r.name}</td>
                        <td className="px-3 py-2 text-slate-500 font-mono">{r.code || "—"}</td>
                        <td className="px-3 py-2 text-slate-600">{r.unit || "pcs"}</td>
                        <td className="px-3 py-2 text-right">{r.quantity ?? 0}</td>
                        <td className="px-3 py-2 text-right">{r.min_quantity ?? 0}</td>
                        <td className="px-3 py-2 text-right">{r.unit_cost != null ? r.unit_cost.toLocaleString() : "0"}</td>
                        {done && (
                          <td className="px-3 py-2">
                            {r._status === "success" ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="h-4 w-4" /> Added
                              </span>
                            ) : r._status === "duplicate" ? (
                              <span className="flex items-center gap-1 text-blue-600">
                                <CheckCircle className="h-4 w-4" /> Updated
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
                  `Import ${rows.length} Material${rows.length !== 1 ? "s" : ""}`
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
