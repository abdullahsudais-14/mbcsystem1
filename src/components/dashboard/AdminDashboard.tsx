"use client";

import { useEffect, useState } from "react";
import {
  Users, Clock, DollarSign, Package, FolderOpen, AlertTriangle, FileText,
  MapPin, TrendingUp, CheckCircle2, XCircle, Timer, Banknote,
} from "lucide-react";
import { StatsCard } from "./StatsCard";
import { RecentActivity } from "./RecentActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

// ── Types ─────────────────────────────────────────────────────────

interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  activeProjects: number;
  lowStockItems: number;
  pendingInvoices: number;
  pendingPayroll: number;
}

interface EmployeeAttendance {
  employee_id: string;
  full_name: string;
  employee_code: string;
  designation: string | null;
  status: string;
  working_hours: number | null;
  overtime_hours: number;
  site_name: string | null;
}

interface PayrollRow {
  employee_id: string;
  full_name: string;
  employee_code: string;
  basic_salary: number;
  present_days: number;
  net_salary: number;
  status: string;
  payment_method: string;
}

interface ProjectRow {
  id: string;
  name: string;
  code: string | null;
  status: string;
  progress_percentage: number;
  budget: number;
  actual_cost: number;
  contract_value: number;
}

interface SiteRow {
  id: string;
  name: string;
  location: string | null;
  status: string;
  workersToday: number;
  totalExpenses: number;
  projectCount: number;
}

const STATUS_ICON: Record<string, React.ReactNode> = {
  present: <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />,
  late:    <Timer className="h-3.5 w-3.5 text-yellow-500" />,
  absent:  <XCircle className="h-3.5 w-3.5 text-red-500" />,
  half_day:<Timer className="h-3.5 w-3.5 text-orange-400" />,
  leave:   <Clock className="h-3.5 w-3.5 text-blue-400" />,
};

// ── Component ──────────────────────────────────────────────────────

export function AdminDashboard() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();

  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0, presentToday: 0, absentToday: 0,
    activeProjects: 0, lowStockItems: 0, pendingInvoices: 0, pendingPayroll: 0,
  });
  const [attendanceData, setAttendanceData] = useState<Array<{ name: string; present: number; absent: number }>>([]);
  const [employeeAttendance, setEmployeeAttendance] = useState<EmployeeAttendance[]>([]);
  const [payrollRows, setPayrollRows] = useState<PayrollRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [sites, setSites] = useState<SiteRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;

    const fetchAll = async () => {
      const today = new Date().toISOString().split("T")[0];
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      // ── Summary stats ────────────────────────────────────────────
      const [empR, attR, projR, stockR, invoiceR, payrollR] = await Promise.all([
        supabase.from("employees").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("attendance").select("status").eq("tenant_id", tenantId).eq("date", today),
        supabase.from("projects").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("materials").select("quantity,min_quantity").eq("tenant_id", tenantId).eq("is_active", true),
        supabase.from("invoices").select("balance").eq("tenant_id", tenantId).eq("status", "overdue"),
        supabase.from("payroll").select("net_salary").eq("tenant_id", tenantId).eq("month", currentMonth).eq("year", currentYear).eq("status", "draft"),
      ]);

      const lowStock = (stockR.data || []).filter((m) => m.quantity <= m.min_quantity).length;
      const byStatus = (attR.data || []).reduce((acc: Record<string, number>, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1; return acc;
      }, {});

      setStats({
        totalEmployees: empR.count || 0,
        presentToday: (byStatus["present"] || 0) + (byStatus["late"] || 0),
        absentToday: byStatus["absent"] || 0,
        activeProjects: projR.count || 0,
        lowStockItems: lowStock,
        pendingInvoices: invoiceR.data?.length || 0,
        pendingPayroll: (payrollR.data || []).reduce((s, p) => s + p.net_salary, 0),
      });

      // ── Weekly attendance chart ──────────────────────────────────
      const days: Array<{ name: string; present: number; absent: number }> = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];
        const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
        const { data } = await supabase.from("attendance").select("status").eq("tenant_id", tenantId).eq("date", dateStr);
        days.push({
          name: dayName,
          present: data?.filter((a) => ["present","late"].includes(a.status)).length || 0,
          absent: data?.filter((a) => a.status === "absent").length || 0,
        });
      }
      setAttendanceData(days);

      // ── Today's individual attendance ────────────────────────────
      const { data: attDetail } = await supabase
        .from("attendance")
        .select("status, working_hours, overtime_hours, employee_id, site_id, employees(full_name, employee_code, designation), sites(name)")
        .eq("tenant_id", tenantId)
        .eq("date", today)
        .order("status");

      if (attDetail) {
        setEmployeeAttendance(attDetail.map((a) => ({
          employee_id: a.employee_id,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          full_name: (a.employees as any)?.full_name || "Unknown",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          employee_code: (a.employees as any)?.employee_code || "",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          designation: (a.employees as any)?.designation || null,
          status: a.status,
          working_hours: a.working_hours,
          overtime_hours: a.overtime_hours || 0,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          site_name: (a.sites as any)?.name || null,
        })));
      }

      // ── Monthly payroll / individual earnings ────────────────────
      const { data: payData } = await supabase
        .from("payroll")
        .select("employee_id, basic_salary, present_days, net_salary, status, payment_method, employees(full_name, employee_code)")
        .eq("tenant_id", tenantId)
        .eq("month", currentMonth)
        .eq("year", currentYear)
        .order("net_salary", { ascending: false });

      if (payData) {
        setPayrollRows(payData.map((p) => ({
          employee_id: p.employee_id,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          full_name: (p.employees as any)?.full_name || "Unknown",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          employee_code: (p.employees as any)?.employee_code || "",
          basic_salary: p.basic_salary,
          present_days: p.present_days,
          net_salary: p.net_salary,
          status: p.status,
          payment_method: p.payment_method,
        })));
      }

      // ── Projects ─────────────────────────────────────────────────
      const { data: projData } = await supabase
        .from("projects")
        .select("id, name, code, status, progress_percentage, budget, actual_cost, contract_value")
        .eq("tenant_id", tenantId)
        .in("status", ["planning", "active", "on_hold"])
        .order("status");

      if (projData) setProjects(projData as ProjectRow[]);

      // ── Sites ─────────────────────────────────────────────────────
      const { data: siteData } = await supabase
        .from("sites")
        .select("id, name, location, status")
        .eq("tenant_id", tenantId)
        .eq("status", "active");

      if (siteData && siteData.length > 0) {
        const siteIds = siteData.map((s) => s.id);

        const [siteAttRes, expenseRes, projCountRes] = await Promise.all([
          supabase.from("attendance").select("site_id, status").eq("tenant_id", tenantId).eq("date", today).in("site_id", siteIds),
          supabase.from("expenses").select("site_id, amount").eq("tenant_id", tenantId).eq("status", "approved").in("site_id", siteIds),
          supabase.from("projects").select("site_id").eq("tenant_id", tenantId).in("status", ["active","planning"]).in("site_id", siteIds),
        ]);

        const workersBySite: Record<string, number> = {};
        (siteAttRes.data || []).forEach((a) => {
          if (a.site_id && ["present","late"].includes(a.status)) {
            workersBySite[a.site_id] = (workersBySite[a.site_id] || 0) + 1;
          }
        });

        const expensesBySite: Record<string, number> = {};
        (expenseRes.data || []).forEach((e) => {
          if (e.site_id) expensesBySite[e.site_id] = (expensesBySite[e.site_id] || 0) + e.amount;
        });

        const projsBySite: Record<string, number> = {};
        (projCountRes.data || []).forEach((p) => {
          if (p.site_id) projsBySite[p.site_id] = (projsBySite[p.site_id] || 0) + 1;
        });

        setSites(siteData.map((s) => ({
          id: s.id,
          name: s.name,
          location: s.location,
          status: s.status,
          workersToday: workersBySite[s.id] || 0,
          totalExpenses: expensesBySite[s.id] || 0,
          projectCount: projsBySite[s.id] || 0,
        })));
      }

      setLoading(false);
    };

    fetchAll();
  }, [tenantId, supabase]);

  // Derived payroll totals
  const payrollTotals = {
    total: payrollRows.reduce((s, r) => s + r.net_salary, 0),
    paid: payrollRows.filter(r => r.status === "paid").reduce((s, r) => s + r.net_salary, 0),
    pending: payrollRows.filter(r => r.status !== "paid").reduce((s, r) => s + r.net_salary, 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Welcome back! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* ── Stats Grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Employees" value={stats.totalEmployees} subtitle={`${stats.presentToday} present today`} icon={Users} color="blue" />
        <StatsCard title="Present Today" value={stats.presentToday} subtitle={`${stats.absentToday} absent`} icon={Clock} color="green" />
        <StatsCard title="Active Projects" value={stats.activeProjects} icon={FolderOpen} color="orange" />
        <StatsCard title="Low Stock Items" value={stats.lowStockItems} subtitle="Need reorder" icon={AlertTriangle} color="red" />
        <StatsCard title="Pending Payroll" value={formatCurrency(stats.pendingPayroll)} subtitle="This month" icon={DollarSign} color="purple" />
        <StatsCard title="Overdue Invoices" value={stats.pendingInvoices} subtitle="Need attention" icon={FileText} color="red" />
      </div>

      {/* ── Weekly Attendance Chart + Recent Activity ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Weekly Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="present" fill="#10b981" name="Present" radius={[2, 2, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <RecentActivity />
      </div>

      {/* ── Today's Individual Attendance ─────────────────────────── */}
      <Card>
        <CardHeader className="pb-2 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              Today&apos;s Attendance
            </CardTitle>
            <div className="flex gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" />Present: {employeeAttendance.filter(a => ["present","late"].includes(a.status)).length}</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500 inline-block" />Absent: {employeeAttendance.filter(a => a.status === "absent").length}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-center py-6 text-sm text-slate-400">Loading...</p>
          ) : employeeAttendance.length === 0 ? (
            <p className="text-center py-6 text-sm text-slate-400">No attendance records for today</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Employee</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Working Hrs</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">OT Hrs</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Site</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employeeAttendance.map((a) => (
                    <tr key={a.employee_id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5">
                        <p className="font-medium">{a.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{a.employee_code}</p>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="flex items-center gap-1.5 capitalize">
                          {STATUS_ICON[a.status] || <Clock className="h-3.5 w-3.5 text-slate-400" />}
                          <span className={`text-xs font-medium ${
                            a.status === "present" ? "text-green-600" :
                            a.status === "absent"  ? "text-red-600" :
                            a.status === "late"    ? "text-yellow-600" : "text-slate-500"
                          }`}>{a.status.replace("_", " ")}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {a.working_hours != null ? `${a.working_hours.toFixed(1)} hrs` : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-blue-600">
                        {a.overtime_hours > 0 ? `${a.overtime_hours} hrs` : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 text-xs">{a.site_name || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Monthly Individual Earnings ───────────────────────────── */}
      <Card>
        <CardHeader className="pb-2 border-b">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Banknote className="h-4 w-4 text-green-500" />
              Monthly Earnings — {new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}
            </CardTitle>
            <div className="flex gap-4 text-xs">
              <span className="text-slate-500">Total: <strong className="text-slate-800">{formatCurrency(payrollTotals.total)}</strong></span>
              <span className="text-green-600">Paid: <strong>{formatCurrency(payrollTotals.paid)}</strong></span>
              <span className="text-orange-500">Pending: <strong>{formatCurrency(payrollTotals.pending)}</strong></span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-center py-6 text-sm text-slate-400">Loading...</p>
          ) : payrollRows.length === 0 ? (
            <p className="text-center py-6 text-sm text-slate-400">No payroll generated for this month yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Employee</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500">Basic Salary</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500">Days</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500">Net Salary</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Method</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payrollRows.map((p) => (
                    <tr key={p.employee_id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5">
                        <p className="font-medium">{p.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{p.employee_code}</p>
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{formatCurrency(p.basic_salary)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{p.present_days}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-green-700">{formatCurrency(p.net_salary)}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="secondary" className="capitalize text-xs">{p.payment_method}</Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Project Progress & Budget ─────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FolderOpen className="h-4 w-4 text-orange-500" />
          <h2 className="text-sm font-semibold text-slate-800">Project Progress & Spending</h2>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : projects.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-sm text-slate-400">No active projects</CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((p) => {
              const spendPct = p.budget > 0 ? Math.min(100, Math.round((p.actual_cost / p.budget) * 100)) : 0;
              const overBudget = p.actual_cost > p.budget && p.budget > 0;
              return (
                <Card key={p.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-slate-800 leading-tight">{p.name}</p>
                        {p.code && <p className="text-xs text-slate-400 font-mono mt-0.5">{p.code}</p>}
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getStatusColor(p.status)}`}>
                        {p.status.replace("_", " ")}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Completion</span>
                        <span className="font-semibold text-slate-700">{p.progress_percentage}%</span>
                      </div>
                      <Progress value={p.progress_percentage} className="h-2" />
                    </div>

                    {/* Budget vs Actual */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> Budget Spent</span>
                        <span className={`font-semibold ${overBudget ? "text-red-600" : "text-slate-700"}`}>{spendPct}%</span>
                      </div>
                      <Progress
                        value={spendPct}
                        className={`h-2 ${overBudget ? "[&>div]:bg-red-500" : "[&>div]:bg-orange-400"}`}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 border-t text-xs">
                      <div>
                        <p className="text-slate-400">Contract</p>
                        <p className="font-semibold text-slate-700">{formatCurrency(p.contract_value)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Budget</p>
                        <p className="font-semibold text-slate-700">{formatCurrency(p.budget)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Spent</p>
                        <p className={`font-semibold ${overBudget ? "text-red-600" : "text-green-700"}`}>{formatCurrency(p.actual_cost)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Site Overview ─────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="h-4 w-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-slate-800">Active Sites Overview</h2>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : sites.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-sm text-slate-400">No active sites</CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sites.map((s) => (
              <Card key={s.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-800 truncate">{s.name}</p>
                      {s.location && <p className="text-xs text-slate-400 truncate">{s.location}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 pt-1 border-t text-xs text-center">
                    <div>
                      <p className="text-2xl font-bold text-green-600">{s.workersToday}</p>
                      <p className="text-slate-400 mt-0.5">Workers Today</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-orange-500">{s.projectCount}</p>
                      <p className="text-slate-400 mt-0.5">Projects</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-700">{formatCurrency(s.totalExpenses)}</p>
                      <p className="text-slate-400 mt-0.5">Expenses</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
