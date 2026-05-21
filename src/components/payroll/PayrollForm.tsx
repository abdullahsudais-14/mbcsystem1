"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { payrollSchema, type PayrollInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { RefreshCw, Zap } from "lucide-react";
import type { Employee } from "@/types";

interface ExistingPayroll {
  id: string;
  employee_id: string;
  basic_salary: number;
  present_days: number;
  absent_days: number;
  overtime_hours: number;
  overtime_amount: number;
  total_allowances: number;
  total_deductions: number;
  advance_deduction: number;
  net_salary: number;
  payment_method: string;
  notes?: string | null;
  status: string;
}

interface PayrollFormProps {
  month: number;
  year: number;
  editRecord?: ExistingPayroll | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function PayrollForm({ month, year, editRecord, onClose, onSuccess }: PayrollFormProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [calculating, setCalculating] = useState(false);
  const [manualNet, setManualNet] = useState(false);
  const isEdit = !!editRecord;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<PayrollInput>({
    resolver: zodResolver(payrollSchema) as unknown as Resolver<PayrollInput>,
    defaultValues: editRecord ? {
      employee_id: editRecord.employee_id,
      month, year,
      basic_salary: editRecord.basic_salary,
      present_days: editRecord.present_days,
      absent_days: editRecord.absent_days,
      overtime_hours: editRecord.overtime_hours,
      overtime_amount: editRecord.overtime_amount,
      total_allowances: editRecord.total_allowances,
      total_deductions: editRecord.total_deductions,
      advance_deduction: editRecord.advance_deduction,
      net_salary: editRecord.net_salary,
      payment_method: editRecord.payment_method as "cash" | "bank" | "cheque",
      notes: editRecord.notes || "",
    } : {
      month, year,
      basic_salary: 0, present_days: 0, absent_days: 0,
      overtime_hours: 0, overtime_amount: 0,
      total_allowances: 0, total_deductions: 0,
      advance_deduction: 0, net_salary: 0,
      payment_method: "cash",
    },
  });

  const employeeId = watch("employee_id");
  const basicSalary = watch("basic_salary");
  const presentDays = watch("present_days");
  const absentDays = watch("absent_days");
  const overtimeHours = watch("overtime_hours");
  const totalAllowances = watch("total_allowances");
  const totalDeductions = watch("total_deductions");
  const advanceDeduction = watch("advance_deduction");

  const daysInMonth = new Date(year, month, 0).getDate();
  const perDay = basicSalary > 0 ? basicSalary / daysInMonth : 0;
  const earnedSalary = perDay * presentDays;
  // Overtime hourly rate = basic / (working days × 8 hrs)
  const hourlyRate = basicSalary > 0 ? basicSalary / (daysInMonth * 8) : 0;
  const overtimeAmount = Math.round(overtimeHours * hourlyRate * 100) / 100;
  const calculatedNet = Math.max(0, Math.round(
    (earnedSalary + overtimeAmount + totalAllowances - totalDeductions - advanceDeduction) * 100
  ) / 100);

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("employees").select("*").eq("tenant_id", tenantId).eq("status", "active")
      .then(({ data }) => { if (data) setEmployees(data as Employee[]); });
  }, [tenantId, supabase]);

  // Auto-load all data when employee is selected (new record only)
  useEffect(() => {
    if (!employeeId || !tenantId || isEdit) return;
    setCalculating(true);

    const from = `${year}-${String(month).padStart(2, "0")}-01`;
    const to = `${year}-${String(month).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;

    // 1. Attendance: present days, absent days, overtime hours
    supabase.from("attendance")
      .select("status, overtime_hours")
      .eq("tenant_id", tenantId)
      .eq("employee_id", employeeId)
      .gte("date", from).lte("date", to)
      .then(({ data }) => {
        const present = data?.filter((a) => ["present", "late"].includes(a.status)).length || 0;
        const absent = data?.filter((a) => a.status === "absent").length || 0;
        const totalOT = data?.reduce((sum, a) => sum + (a.overtime_hours || 0), 0) || 0;
        setValue("present_days", present);
        setValue("absent_days", absent);
        setValue("overtime_hours", Math.round(totalOT * 10) / 10);
        setCalculating(false);
      });

    // 2. Employee basic salary
    supabase.from("employees").select("basic_salary").eq("id", employeeId).single()
      .then(({ data }) => { if (data) setValue("basic_salary", data.basic_salary); });

    // 3. Previous month's payroll → pre-fill allowances and deductions
    supabase.from("payroll")
      .select("total_allowances, total_deductions")
      .eq("tenant_id", tenantId)
      .eq("employee_id", employeeId)
      .eq("month", prevMonth)
      .eq("year", prevYear)
      .single()
      .then(({ data }) => {
        if (data) {
          if (data.total_allowances > 0) setValue("total_allowances", data.total_allowances);
          if (data.total_deductions > 0) setValue("total_deductions", data.total_deductions);
        }
      });

    // 4. Approved salary advances → pre-fill advance deduction
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("salary_advances")
      .select("amount_per_month")
      .eq("tenant_id", tenantId)
      .eq("employee_id", employeeId)
      .eq("status", "approved")
      .then(({ data }: { data: Array<{ amount_per_month: number | null }> | null }) => {
        if (data && data.length > 0) {
          const total = data.reduce((sum, a) => sum + (a.amount_per_month || 0), 0);
          if (total > 0) setValue("advance_deduction", Math.round(total * 100) / 100);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  // Keep overtime_amount in sync with derived value (hours × hourly rate)
  useEffect(() => {
    setValue("overtime_amount", overtimeAmount);
  }, [overtimeAmount, setValue]);

  // Auto-sync net salary unless manually overridden
  useEffect(() => {
    if (!manualNet) setValue("net_salary", calculatedNet);
  }, [calculatedNet, manualNet, setValue]);

  const recalculate = () => {
    setManualNet(false);
    setValue("net_salary", calculatedNet);
  };

  const onSubmit = async (data: PayrollInput) => {
    if (!tenantId) return;
    setLoading(true);
    let error;
    if (isEdit && editRecord) {
      ({ error } = await supabase.from("payroll").update({ ...data, tenant_id: tenantId }).eq("id", editRecord.id));
    } else {
      ({ error } = await supabase.from("payroll").upsert({ ...data, tenant_id: tenantId }));
    }
    setLoading(false);
    if (error) toast.error("Failed to save payroll: " + error.message);
    else { toast.success("Payroll saved!"); onSuccess(); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Payroll" : "Generate Payroll"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Employee */}
          <div className="space-y-1.5">
            <Label>Employee *</Label>
            {isEdit ? (
              <Input
                value={employees.find(e => e.id === editRecord?.employee_id)?.full_name || "Loading..."}
                disabled
              />
            ) : (
              <Select onValueChange={(v) => { setValue("employee_id", v); setManualNet(false); }}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>
                  {employees.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.full_name} ({e.employee_code})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.employee_id && <p className="text-xs text-red-500">{errors.employee_id.message}</p>}
          </div>

          {/* Section 1: Auto-populated & editable */}
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 space-y-3">
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-blue-500" />
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                Auto-populated from records
              </p>
              {calculating && (
                <span className="text-xs text-slate-400 font-normal">(loading…)</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Basic Salary</Label>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">auto</Badge>
                </div>
                <Input
                  {...register("basic_salary")}
                  type="number" step="0.01"
                  onChange={(e) => { setValue("basic_salary", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Present Days</Label>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">auto</Badge>
                </div>
                <Input
                  {...register("present_days")}
                  type="number"
                  onChange={(e) => { setValue("present_days", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Absent Days</Label>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">auto</Badge>
                </div>
                <Input
                  {...register("absent_days")}
                  type="number"
                  onChange={(e) => { setValue("absent_days", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Extra / OT Hours</Label>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">auto</Badge>
                </div>
                <Input
                  {...register("overtime_hours")}
                  type="number" step="0.5"
                  onChange={(e) => { setValue("overtime_hours", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Smart-filled & editable */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Adjustments
              <span className="ml-1 font-normal normal-case text-slate-400">(pre-filled from previous records)</span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Allowances</Label>
                  <Badge variant="outline" className="text-[10px] px-1 py-0 text-slate-400">prev</Badge>
                </div>
                <Input
                  {...register("total_allowances")}
                  type="number" step="0.01"
                  placeholder="0.00"
                  onChange={(e) => { setValue("total_allowances", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Deductions</Label>
                  <Badge variant="outline" className="text-[10px] px-1 py-0 text-slate-400">prev</Badge>
                </div>
                <Input
                  {...register("total_deductions")}
                  type="number" step="0.01"
                  placeholder="0.00"
                  onChange={(e) => { setValue("total_deductions", Number(e.target.value)); setManualNet(false); }}
                />
              </div>
              <div className="col-span-2 space-y-1">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Advance Deduction</Label>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">auto</Badge>
                </div>
                <Input
                  {...register("advance_deduction")}
                  type="number" step="0.01"
                  placeholder="0.00"
                  onChange={(e) => { setValue("advance_deduction", Number(e.target.value)); setManualNet(false); }}
                />
                <p className="text-xs text-slate-400">From approved salary advances. Adjust if needed.</p>
              </div>
            </div>
          </div>

          {/* Calculation Breakdown */}
          <div className="rounded-lg bg-white border p-3 space-y-1.5 text-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Calculation Breakdown</p>
            <div className="flex justify-between text-slate-600">
              <span>Per day rate ({daysInMonth} days/month)</span>
              <span>{formatCurrency(perDay)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Earned ({presentDays} days × {formatCurrency(perDay)})</span>
              <span>{formatCurrency(earnedSalary)}</span>
            </div>
            {overtimeHours > 0 && (
              <div className="flex justify-between text-blue-600">
                <span>+ Overtime ({overtimeHours} hrs × {formatCurrency(hourlyRate)}/hr)</span>
                <span>{formatCurrency(overtimeAmount)}</span>
              </div>
            )}
            {totalAllowances > 0 && (
              <div className="flex justify-between text-green-600">
                <span>+ Allowances</span>
                <span>{formatCurrency(totalAllowances)}</span>
              </div>
            )}
            {totalDeductions > 0 && (
              <div className="flex justify-between text-red-500">
                <span>− Deductions</span>
                <span>{formatCurrency(totalDeductions)}</span>
              </div>
            )}
            {advanceDeduction > 0 && (
              <div className="flex justify-between text-red-500">
                <span>− Advance</span>
                <span>{formatCurrency(advanceDeduction)}</span>
              </div>
            )}
            <Separator className="my-1" />
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Auto-calculated Net</span>
              <span>{formatCurrency(calculatedNet)}</span>
            </div>
          </div>

          {/* Net Salary + Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-green-700 font-semibold">
                  Net Salary {manualNet && <span className="text-xs text-orange-500 font-normal">(manual)</span>}
                </Label>
                {manualNet && (
                  <button type="button" onClick={recalculate} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    <RefreshCw className="h-3 w-3" /> Recalculate
                  </button>
                )}
              </div>
              <Input
                {...register("net_salary")}
                type="number"
                step="0.01"
                className="font-bold text-green-700"
                onChange={(e) => { setValue("net_salary", Number(e.target.value)); setManualNet(true); }}
              />
            </div>
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <Select
                onValueChange={(v) => setValue("payment_method", v as "cash" | "bank" | "cheque")}
                defaultValue={editRecord?.payment_method || "cash"}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <Label>Notes</Label>
            <Input {...register("notes")} placeholder="Optional notes..." />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save Payroll</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
