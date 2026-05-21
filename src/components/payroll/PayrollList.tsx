"use client";

import { useEffect, useState } from "react";
import { Plus, DollarSign, Pencil, Download, Filter, SlidersHorizontal, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { PayrollForm } from "./PayrollForm";
import { toast } from "sonner";
import { exportToCsv } from "@/lib/csvExport";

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

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function PayrollList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isAccountant } = useAuth();
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [filtered, setFiltered] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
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

  // ── Client-side filters ────────────────────────────────────────
  useEffect(() => {
    let result = records;
    if (statusFilter !== "all") result = result.filter((r) => r.status === statusFilter);
    if (methodFilter !== "all") result = result.filter((r) => r.payment_method === methodFilter);
    setFiltered(result);
  }, [records, statusFilter, methodFilter]);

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

  const handleEdit = (record: PayrollRecord) => { setEditRecord(record); setShowForm(true); };

  const totalPayroll = filtered.reduce((sum, r) => sum + r.net_salary, 0);
  const paidTotal    = filtered.filter((r) => r.status === "paid").reduce((s, r) => s + r.net_salary, 0);
  const pendingTotal = filtered.filter((r) => r.status !== "paid").reduce((s, r) => s + r.net_salary, 0);

  const handleExport = () => {
    const month = MONTHS[Number(selectedMonth) - 1];
    exportToCsv(`payroll_${month}_${selectedYear}`, filtered.map((r) => ({
      "Employee Name":      r.employees?.full_name ?? "",
      "Employee Code":      r.employees?.employee_code ?? "",
      "Month":              month,
      "Year":               selectedYear,
      "Basic Salary":       r.basic_salary,
      "Present Days":       r.present_days,
      "Absent Days":        r.absent_days,
      "Overtime Hours":     r.overtime_hours,
      "Overtime Amount":    r.overtime_amount,
      "Total Allowances":   r.total_allowances,
      "Total Deductions":   r.total_deductions,
      "Advance Deduction":  r.advance_deduction,
      "Net Salary":         r.net_salary,
      "Status":             r.status,
      "Payment Method":     r.payment_method,
      "Payment Date":       r.payment_date ?? "",
      "Notes":              r.notes ?? "",
    })));
  };

  return (
    <div className="space-y-4">

      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        {/* Left: period + filters */}
        <div className="flex gap-2 items-center flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            Period
          </div>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="h-8 w-32 text-xs border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => (
                <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="h-8 w-24 text-xs border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2024, 2025, 2026].map((y) => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-28 text-xs border-slate-200">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
            </SelectContent>
          </Select>

          {/* Payment method filter */}
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="h-8 w-32 text-xs border-slate-200">
              <SelectValue placeholder="All Methods" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              <SelectItem value="cash">Cash</SelectItem>
              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
              <SelectItem value="cheque">Cheque</SelectItem>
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

        {/* Right: export + generate */}
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          {(isAdmin() || isAccountant()) && (
            <Button
              size="sm"
              onClick={() => { setEditRecord(null); setShowForm(true); }}
              className="h-8 gap-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Generate Payroll
            </Button>
          )}
        </div>
      </div>

      {/* ── Table card ──────────────────────────────────────────── */}
      <Card className="border-slate-100">
        <CardHeader className="py-3 px-4 border-b border-slate-100">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-sm font-semibold text-slate-800">
              Payroll — {MONTHS[Number(selectedMonth) - 1]} {selectedYear}
            </CardTitle>
            <div className="flex items-center gap-3 text-xs flex-wrap">
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                <DollarSign className="h-3 w-3" />
                Total: {formatCurrency(totalPayroll)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium">
                Paid: {formatCurrency(paidTotal)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-500 font-medium">
                Pending: {formatCurrency(pendingTotal)}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Employee</TableHead>
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Basic</TableHead>
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Days</TableHead>
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Net Salary</TableHead>
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Method</TableHead>
                {(isAdmin() || isAccountant()) && (
                  <TableHead className="text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-10 text-slate-400 text-sm">Loading...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-10 text-slate-400 text-sm">No payroll records for this period</TableCell></TableRow>
              ) : filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50/60 transition-colors">
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm text-slate-800">{r.employees?.full_name}</p>
                      <p className="text-xs text-slate-400 font-mono">{r.employees?.employee_code}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{formatCurrency(r.basic_salary)}</TableCell>
                  <TableCell className="text-sm">
                    <span className="text-emerald-600 font-medium">{r.present_days}P</span>
                    <span className="text-slate-300 mx-1">/</span>
                    <span className="text-red-400">{r.absent_days}A</span>
                  </TableCell>
                  <TableCell className="font-semibold text-sm text-emerald-700">{formatCurrency(r.net_salary)}</TableCell>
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
                        {r.status !== "paid" && (
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(r)} className="h-7 w-7 p-0 text-slate-400">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {r.status === "draft" && (
                          <Button size="sm" variant="outline" onClick={() => handleApprove(r.id)} className="h-7 text-xs border-slate-200">
                            Approve
                          </Button>
                        )}
                        {r.status === "approved" && (
                          <Button size="sm" onClick={() => handleMarkPaid(r.id)} className="h-7 text-xs">
                            Mark Paid
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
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
