"use client";

import { useEffect, useState } from "react";
import { Plus, DollarSign, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { PayrollForm } from "./PayrollForm";
import { toast } from "sonner";

interface PayrollRecord {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  basic_salary: number;
  net_salary: number;
  status: string;
  payment_method: string;
  payment_date: string | null;
  present_days: number;
  absent_days: number;
  overtime_hours: number;
  overtime_amount: number;
  total_allowances: number;
  total_deductions: number;
  advance_deduction: number;
  notes: string | null;
  employees: { full_name: string; employee_code: string } | null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function PayrollList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isAccountant } = useAuth();
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [showForm, setShowForm] = useState(false);
  const [editRecord, setEditRecord] = useState<PayrollRecord | null>(null);

  const fetchPayroll = async () => {
    if (!tenantId) return;
    setLoading(true);
    const { data } = await supabase
      .from("payroll")
      .select("*,employees(full_name,employee_code)")
      .eq("tenant_id", tenantId)
      .eq("month", Number(selectedMonth))
      .eq("year", Number(selectedYear))
      .order("created_at", { ascending: false });
    setRecords((data || []) as unknown as PayrollRecord[]);
    setLoading(false);
  };

  useEffect(() => { fetchPayroll(); }, [tenantId, selectedMonth, selectedYear]);

  const handleApprove = async (id: string) => {
    const { error } = await supabase.from("payroll").update({ status: "approved" }).eq("id", id);
    if (error) toast.error("Failed to approve");
    else { toast.success("Payroll approved"); fetchPayroll(); }
  };

  const handleMarkPaid = async (id: string) => {
    const { error } = await supabase.from("payroll").update({ status: "paid", payment_date: new Date().toISOString().split("T")[0] }).eq("id", id);
    if (error) toast.error("Failed to update");
    else { toast.success("Marked as paid"); fetchPayroll(); }
  };

  const handleEdit = (record: PayrollRecord) => {
    setEditRecord(record);
    setShowForm(true);
  };

  const totalPayroll = records.reduce((sum, r) => sum + r.net_salary, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-end justify-between">
        <div className="flex gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Month</Label>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Year</Label>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-24 h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2026].map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        {(isAdmin() || isAccountant()) && (
          <Button onClick={() => { setEditRecord(null); setShowForm(true); }} className="gap-2">
            <Plus className="h-4 w-4" />
            Generate Payroll
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="py-3 px-4 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Payroll — {MONTHS[Number(selectedMonth) - 1]} {selectedYear}
            </CardTitle>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-orange-500" />
              <span className="font-bold text-sm">{formatCurrency(totalPayroll)}</span>
              <span className="text-xs text-slate-400">total</span>
            </div>
          </div>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Basic</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Net Salary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Method</TableHead>
              {(isAdmin() || isAccountant()) && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : records.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">No payroll records for this period</TableCell></TableRow>
            ) : records.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{r.employees?.full_name}</p>
                    <p className="text-xs text-slate-400 font-mono">{r.employees?.employee_code}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{formatCurrency(r.basic_salary)}</TableCell>
                <TableCell className="text-sm">
                  <span className="text-green-600">{r.present_days}P</span>
                  <span className="text-slate-400 mx-1">/</span>
                  <span className="text-red-500">{r.absent_days}A</span>
                </TableCell>
                <TableCell className="font-semibold text-sm">{formatCurrency(r.net_salary)}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(r.status)}`}>
                    {r.status}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize text-xs">{r.payment_method}</Badge>
                </TableCell>
                {(isAdmin() || isAccountant()) && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Edit is available for draft and approved records */}
                      {r.status !== "paid" && (
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(r)} className="h-7 w-7 p-0">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {r.status === "draft" && (
                        <Button size="sm" variant="outline" onClick={() => handleApprove(r.id)} className="h-7 text-xs">Approve</Button>
                      )}
                      {r.status === "approved" && (
                        <Button size="sm" onClick={() => handleMarkPaid(r.id)} className="h-7 text-xs">Mark Paid</Button>
                      )}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <PayrollForm
          month={Number(selectedMonth)}
          year={Number(selectedYear)}
          editRecord={editRecord}
          onClose={() => { setShowForm(false); setEditRecord(null); }}
          onSuccess={() => { setShowForm(false); setEditRecord(null); fetchPayroll(); }}
        />
      )}
    </div>
  );
}
