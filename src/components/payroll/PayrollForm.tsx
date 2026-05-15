"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { payrollSchema, type PayrollInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Employee } from "@/types";

interface PayrollFormProps {
  month: number;
  year: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function PayrollForm({ month, year, onClose, onSuccess }: PayrollFormProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [calculating, setCalculating] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<PayrollInput>({
    resolver: zodResolver(payrollSchema) as unknown as Resolver<PayrollInput>,
    defaultValues: {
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
  const overtimeAmount = watch("overtime_amount");
  const totalAllowances = watch("total_allowances");
  const totalDeductions = watch("total_deductions");
  const advanceDeduction = watch("advance_deduction");

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("employees").select("*").eq("tenant_id", tenantId).eq("status", "active")
      .then(({ data }) => { if (data) setEmployees(data as Employee[]); });
  }, [tenantId, supabase]);

  // Auto-calculate attendance
  useEffect(() => {
    if (!employeeId || !tenantId) return;
    setCalculating(true);
    const from = `${year}-${String(month).padStart(2, "0")}-01`;
    const to = `${year}-${String(month).padStart(2, "0")}-${new Date(year, month, 0).getDate()}`;

    supabase.from("attendance")
      .select("status")
      .eq("tenant_id", tenantId)
      .eq("employee_id", employeeId)
      .gte("date", from).lte("date", to)
      .then(({ data }) => {
        const present = data?.filter((a) => ["present", "late"].includes(a.status)).length || 0;
        const absent = data?.filter((a) => a.status === "absent").length || 0;
        setValue("present_days", present);
        setValue("absent_days", absent);
        setCalculating(false);
      });

    supabase.from("employees").select("basic_salary").eq("id", employeeId).single()
      .then(({ data }) => { if (data) setValue("basic_salary", data.basic_salary); });
  }, [employeeId, tenantId, month, year, supabase, setValue]);

  // Auto-calc net salary
  useEffect(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const perDaySalary = basicSalary / daysInMonth;
    const earnedSalary = perDaySalary * presentDays;
    const net = earnedSalary + overtimeAmount + totalAllowances - totalDeductions - advanceDeduction;
    setValue("net_salary", Math.max(0, Math.round(net * 100) / 100));
  }, [basicSalary, presentDays, absentDays, overtimeAmount, totalAllowances, totalDeductions, advanceDeduction, month, year, setValue]);

  const onSubmit = async (data: PayrollInput) => {
    if (!tenantId) return;
    setLoading(true);
    const { error } = await supabase.from("payroll").upsert({
      ...data,
      tenant_id: tenantId,
    });
    setLoading(false);
    if (error) toast.error("Failed to save payroll: " + error.message);
    else { toast.success("Payroll saved!"); onSuccess(); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Generate Payroll</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Employee *</Label>
            <Select onValueChange={(v) => setValue("employee_id", v)}>
              <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.full_name} ({e.employee_code})</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.employee_id && <p className="text-xs text-red-500">{errors.employee_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Basic Salary</Label>
              <Input {...register("basic_salary")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Present Days {calculating && <span className="text-xs text-slate-400">(loading...)</span>}</Label>
              <Input {...register("present_days")} type="number" />
            </div>
            <div className="space-y-1">
              <Label>Absent Days</Label>
              <Input {...register("absent_days")} type="number" />
            </div>
            <div className="space-y-1">
              <Label>Overtime Hours</Label>
              <Input {...register("overtime_hours")} type="number" step="0.5" />
            </div>
            <div className="space-y-1">
              <Label>Overtime Amount</Label>
              <Input {...register("overtime_amount")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Allowances</Label>
              <Input {...register("total_allowances")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Deductions</Label>
              <Input {...register("total_deductions")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Advance Deduction</Label>
              <Input {...register("advance_deduction")} type="number" step="0.01" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Net Salary</Label>
              <Input {...register("net_salary")} type="number" step="0.01" className="font-bold text-green-600" readOnly />
            </div>
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <Select onValueChange={(v) => setValue("payment_method", v as "cash" | "bank" | "cheque")} defaultValue="cash">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
