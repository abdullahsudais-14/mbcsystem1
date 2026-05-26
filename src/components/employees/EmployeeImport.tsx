"use client";

import { useCallback, useRef, useState } from "react";
import {
  Upload, FileSpreadsheet, FileImage, FileText,
  X, Check, AlertCircle, Loader2, Trash2, ChevronDown, ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";
import type { ImportedEmployee } from "@/app/api/employees/import/route";

interface EmployeeImportProps {
  onClose: () => void;
  onSuccess: () => void;
}

type ImportRow = ImportedEmployee & { _id: string; _error?: string; _selected: boolean };

const ACCEPTED = ".xlsx,.xls,.csv,.pdf,.jpg,.jpeg,.png,.webp";

const FILE_ICONS: Record<string, React.ReactNode> = {
  excel: <FileSpreadsheet className="h-8 w-8 text-green-600" />,
  pdf: <FileText className="h-8 w-8 text-red-500" />,
  image: <FileImage className="h-8 w-8 text-blue-500" />,
};

function getFileType(file: File) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (file.type.startsWith("image/")) return "image";
  return "excel";
}

function uid() {
  return Math.random().toString(36).slice(2);
}

export function EmployeeImport({ onClose, onSuccess }: EmployeeImportProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { canAddEmployee, maxEmployees } = usePlan();
  const { t } = useLanguage();

  const [step, setStep] = useState<"upload" | "review" | "done">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (f: File) => {
    setFile(f);
    setProcessing(true);

    try {
      const body = new FormData();
      body.append("file", f);
      const res = await fetch("/api/employees/import", { method: "POST", body });
      const json = await res.json();

      if (!res.ok) throw new Error(json.error ?? t("errors.loadFailed"));

      const employees: ImportedEmployee[] = json.employees ?? [];
      if (employees.length === 0) {
        toast.warning(t("employees.importNoRecords"));
        setProcessing(false);
        return;
      }

      setRows(
        employees.map((e) => ({
          ...e,
          _id: uid(),
          _selected: true,
          employment_type: e.employment_type || "monthly",
        }))
      );
      setStep("review");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("errors.loadFailed"));
    } finally {
      setProcessing(false);
    }
  }, [t]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) processFile(f);
    },
    [processFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
  };

  const updateRow = (id: string, field: keyof ImportedEmployee, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r._id === id ? { ...r, [field]: value } : r))
    );
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r._id !== id));
  };

  const toggleSelect = (id: string) => {
    setRows((prev) =>
      prev.map((r) => (r._id === id ? { ...r, _selected: !r._selected } : r))
    );
  };

  const selectedRows = rows.filter((r) => r._selected);

  const handleImport = async () => {
    if (!tenantId) return;
    setSaving(true);

    let successCount = 0;
    let failCount = 0;
    let limitHit = false;
    const updated: ImportRow[] = [...rows];

    // Fetch current count once before the loop
    const { count: currentCount } = await supabase
      .from("employees")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId);

    let runningCount = currentCount ?? 0;

    for (const row of selectedRows) {
      if (!canAddEmployee(runningCount)) {
        limitHit = true;
        break;
      }

      // Guarantee unique codes per row using row._id
      const unique = `${Date.now()}-${row._id}`;
      const payload = {
        tenant_id: tenantId,
        full_name: row.full_name,
        employee_code: row.employee_code || `EMP-${unique.slice(-8)}`,
        phone: row.phone || "",
        email: row.email || null,
        cnic: row.cnic || null,
        designation: row.designation || null,
        employment_type: (row.employment_type as "monthly" | "daily" | "hourly") || "monthly",
        basic_salary: row.basic_salary ?? 0,
        daily_wage: row.daily_wage ?? 0,
        joining_date: row.joining_date || new Date().toISOString().slice(0, 10),
        bank_name: row.bank_name || null,
        bank_account: row.bank_account || null,
        emergency_contact: row.emergency_contact || null,
        emergency_phone: row.emergency_phone || null,
        address: row.address || null,
        status: "active" as const,
        qr_code: `EMP-${tenantId.slice(0, 8)}-${unique}`,
      };

      const { error } = await supabase.from("employees").insert(payload);
      const idx = updated.findIndex((r) => r._id === row._id);
      if (error) {
        console.error("Insert error for", row.full_name, error);
        failCount++;
        updated[idx] = { ...updated[idx], _error: error.message };
      } else {
        successCount++;
        runningCount++;
        updated[idx] = { ...updated[idx], _selected: false };
      }
    }

    setRows(updated);
    setSaving(false);

    if (limitHit) {
      toast.error(
        t("employees.importLimitHit", { max: maxEmployees, n: successCount }),
        { action: { label: t("plan.upgrade"), onClick: () => (window.location.href = "/settings?tab=billing") } }
      );
    } else if (successCount > 0 && failCount === 0) {
      toast.success(t("employees.importSuccess", { n: successCount }));
      onSuccess();
      return;
    } else if (successCount > 0) {
      toast.warning(t("employees.importPartial", { n: successCount, m: failCount }));
    } else if (failCount > 0) {
      toast.error(t("employees.importAllFailed", { n: failCount }));
    }
  };

  // Field labels for the expanded row editor — keyed to existing i18n keys
  const fieldLabels: [keyof ImportedEmployee, string][] = [
    ["full_name",        t("employees.fullName")],
    ["employee_code",    t("employees.employeeCode")],
    ["phone",            t("employees.phone")],
    ["email",            t("employees.email")],
    ["cnic",             t("employees.cnic")],
    ["designation",      t("employees.designation")],
    ["department",       t("employees.department")],
    ["joining_date",     t("employees.joiningDate")],
    ["employment_type",  t("employees.employmentType")],
    ["basic_salary",     t("employees.basicSalary")],
    ["bank_name",        t("employees.bankName")],
    ["bank_account",     t("employees.bankAccount")],
    ["address",          t("employees.address")],
  ];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-orange-500" />
            {t("employees.importTitle")}
          </DialogTitle>
        </DialogHeader>

        {/* STEP 1 — Upload */}
        {step === "upload" && (
          <div className="flex-1 flex flex-col items-center justify-center py-6">
            <div
              onDrop={onDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onClick={() => inputRef.current?.click()}
              className={`w-full border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                dragging
                  ? "border-orange-400 bg-orange-50"
                  : "border-slate-300 hover:border-orange-400 hover:bg-orange-50/50"
              }`}
            >
              {processing ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
                  <p className="text-sm font-medium text-slate-700">{t("employees.importReading")}</p>
                  <p className="text-xs text-slate-400">{t("employees.importTakesSeconds")}</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-center gap-3 mb-4">
                    {FILE_ICONS.excel}
                    {FILE_ICONS.pdf}
                    {FILE_ICONS.image}
                  </div>
                  <p className="text-base font-semibold text-slate-700 mb-1">
                    {t("employees.importDropHint")}
                  </p>
                  <p className="text-sm text-slate-400">
                    {t("employees.importSupports")}
                  </p>
                  <p className="mt-3 text-xs text-orange-600 font-medium">
                    {t("employees.importAiHint")}
                  </p>
                </>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED}
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="mt-5 grid grid-cols-3 gap-3 w-full text-center text-xs text-slate-500">
              <div className="bg-slate-50 rounded-lg p-3">
                <FileSpreadsheet className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <p className="font-medium text-slate-700">Excel / CSV</p>
                <p>Any column layout — AI maps headers to fields</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <FileText className="h-5 w-5 text-red-500 mx-auto mb-1" />
                <p className="font-medium text-slate-700">PDF</p>
                <p>Tables, lists, HR forms — all read automatically</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <FileImage className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                <p className="font-medium text-slate-700">Image</p>
                <p>Photos of employee lists, ID cards, forms</p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 — Review */}
        {step === "review" && (
          <>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {file && (
                  <Badge variant="secondary" className="gap-1">
                    {FILE_ICONS[getFileType(file)]}
                    {file.name}
                  </Badge>
                )}
                <span className="text-sm text-slate-500">
                  {t("employees.importSelected", { n: selectedRows.length, total: rows.length })}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setStep("upload"); setRows([]); setFile(null); }}
              >
                {t("employees.uploadDifferent")}
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {rows.map((row) => (
                <div
                  key={row._id}
                  className={`border rounded-lg transition-all ${
                    row._error
                      ? "border-red-300 bg-red-50"
                      : row._selected
                      ? "border-orange-200 bg-orange-50/30"
                      : "border-slate-200 bg-slate-50 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={row._selected}
                      onChange={() => toggleSelect(row._id)}
                      className="rounded border-slate-300 text-orange-500"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{row.full_name || "—"}</p>
                      {row._error ? (
                        <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 flex-shrink-0" />
                          {row._error}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 truncate">
                          {[row.designation, row.phone, row.email].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => setExpandedRow(expandedRow === row._id ? null : row._id)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      {expandedRow === row._id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => removeRow(row._id)}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {expandedRow === row._id && (
                    <div className="border-t border-slate-200 px-3 py-3 grid grid-cols-2 gap-2">
                      {fieldLabels.map(([field, label]) => (
                        <div key={field} className="space-y-0.5">
                          <label className="text-xs text-slate-500">{label}</label>
                          <Input
                            className="h-7 text-xs"
                            value={(row[field] ?? "") as string}
                            onChange={(e) => updateRow(row._id, field, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <DialogFooter className="mt-3 flex-shrink-0">
              <Button variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
              <Button
                className="gap-2 bg-orange-500 hover:bg-orange-600 text-white"
                disabled={selectedRows.length === 0 || saving}
                onClick={handleImport}
              >
                {saving ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> {t("employees.importing")}</>
                ) : (
                  <><Check className="h-4 w-4" /> {t("employees.importN", { n: selectedRows.length })}</>
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
