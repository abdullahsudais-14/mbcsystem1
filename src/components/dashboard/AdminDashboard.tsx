"use client";

import { useEffect, useState } from "react";
import {
  Users, Clock, DollarSign, Package, FolderOpen, AlertTriangle, FileText,
  MapPin, TrendingUp, CheckCircle2, XCircle, Timer, Banknote,
  Filter, SlidersHorizontal, Download, MoreHorizontal, Calendar,
} from "lucide-react";
import { StatsCard } from "./StatsCard";
import { RecentActivity } from "./RecentActivity";
import { ActivityAnalytics } from "./ActivityAnalytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { exportToCsv } from "@/lib/csvExport";
import { useTenantSettings } from "@/hooks/useTenantSettings";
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
  present:  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
  late:     <Timer className="h-3.5 w-3.5 text-yellow-500" />,
  absent:   <XCircle className="h-3.5 w-3.5 text-red-500" />,
  half_day: <Timer className="h-3.5 w-3.5 text-orange-400" />,
  leave:    <Clock className="h-3.5 w-3.5 text-blue-400" />,
};

// ── Helpers ────────────────────────────────────────────────────────

function SectionActions({
  onFilter,
  onSort,
  onExport,
}: {
  onFilter?: () => void;
  onSort?: () => void;
  onExport?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-1.5">
      <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs font-medium text-slate-500 border-slate-200" onClick={onFilter}>
        <Filter className="h-3 w-3" />
        {t("common.filter")}
      </Button>
      <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs font-medium text-slate-500 border-slate-200" onClick={onSort}>
        <SlidersHorizontal className="h-3 w-3" />
        {t("common.sort")}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className="h-7 w-7 p-0 border-slate-200 text-slate-500">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="text-xs">
          <DropdownMenuItem className="gap-2 text-xs" onClick={onExport}>
            <Download className="h-3.5 w-3.5" /> {t("dashboard.exportCsv")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// ── Component ──────────────────────────────────────────────────────

export function AdminDashboard() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { fmtDate, config } = useTenantSettings();
  const { t } = useLanguage();

  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0, presentToday: 0, absentToday: 0,
    activeProjects: 0, lowStockItems: 0, pendingInvoices: 0, pendingPayroll: 0,
  });
  const [attendanceData, setAttendanceData] = useState<Array<{ name: string; present: number; absent: number }>>([]);
  const [employeeAttendance, setEmployeeAttendance] = useState<EmployeeAttendance[]>([]);
  const [filteredAttendance, setFilteredAttendance] = useState<EmployeeAttendance[]>([]);
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState("all");
  const [payrollRows, setPayrollRows] = useState<PayrollRow[]>([]);
  const [filteredPayroll, setFilteredPayroll] = useState<PayrollRow[]>([]);
  const [payrollStatusFilter, setPayrollStatusFilter] = useState("all");
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<ProjectRow[]>([]);
  const [projectStatusFilter, setProjectStatusFilter] = useState("all");
  const [sites, setSites] = useState<SiteRow[]>([]);
  const [chartPeriod, setChartPeriod] = useState("weekly");
  const [loading, setLoading] = useState(true);

  // Date range display
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);
  const dateRangeLabel = `${fmtDate(sevenDaysAgo)} – ${fmtDate(today)}`;

  useEffect(() => {
    if (!tenantId) return;

    const fetchAll = async () => {
      const todayStr = new Date().toISOString().split("T")[0];
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      // ── Summary stats ────────────────────────────────────────────
      const [empR, attR, projR, stockR, invoiceR, payrollR] = await Promise.all([
        supabase.from("employees").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("attendance").select("status").eq("tenant_id", tenantId).eq("date", todayStr),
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
        const dayName = new Intl.DateTimeFormat(config.locale, { timeZone: config.timezone, weekday: "short" }).format(d);
        const { data } = await supabase.from("attendance").select("status").eq("tenant_id", tenantId).eq("date", dateStr);
        days.push({
          name: dayName,
          present: data?.filter((a) => ["present", "late"].includes(a.status)).length || 0,
          absent: data?.filter((a) => a.status === "absent").length || 0,
        });
      }
      setAttendanceData(days);

      // ── Today's individual attendance ────────────────────────────
      const { data: attDetail } = await supabase
        .from("attendance")
        .select("status, working_hours, overtime_hours, employee_id, site_id, employees(full_name, employee_code, designation), sites(name)")
        .eq("tenant_id", tenantId)
        .eq("date", todayStr)
        .order("status");

      if (attDetail) {
        const mapped = attDetail.map((a) => ({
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
        }));
        setEmployeeAttendance(mapped);
        setFilteredAttendance(mapped);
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
        const mapped = payData.map((p) => ({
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
        }));
        setPayrollRows(mapped);
        setFilteredPayroll(mapped);
      }

      // ── Projects ─────────────────────────────────────────────────
      const { data: projData } = await supabase
        .from("projects")
        .select("id, name, code, status, progress_percentage, budget, actual_cost, contract_value")
        .eq("tenant_id", tenantId)
        .in("status", ["planning", "active", "on_hold"])
        .order("status");

      if (projData) {
        setProjects(projData as ProjectRow[]);
        setFilteredProjects(projData as ProjectRow[]);
      }

      // ── Sites ─────────────────────────────────────────────────────
      const { data: siteData } = await supabase
        .from("sites")
        .select("id, name, location, status")
        .eq("tenant_id", tenantId)
        .eq("status", "active");

      if (siteData && siteData.length > 0) {
        const siteIds = siteData.map((s) => s.id);

        const [siteAttRes, expenseRes, projCountRes] = await Promise.all([
          supabase.from("attendance").select("site_id, status").eq("tenant_id", tenantId).eq("date", todayStr).in("site_id", siteIds),
          supabase.from("expenses").select("site_id, amount").eq("tenant_id", tenantId).eq("status", "approved").in("site_id", siteIds),
          supabase.from("projects").select("site_id").eq("tenant_id", tenantId).in("status", ["active", "planning"]).in("site_id", siteIds),
        ]);

        const workersBySite: Record<string, number> = {};
        (siteAttRes.data || []).forEach((a) => {
          if (a.site_id && ["present", "late"].includes(a.status)) {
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

  // ── Filter effects ─────────────────────────────────────────────

  useEffect(() => {
    setFilteredAttendance(
      attendanceStatusFilter === "all"
        ? employeeAttendance
        : employeeAttendance.filter((a) => a.status === attendanceStatusFilter)
    );
  }, [attendanceStatusFilter, employeeAttendance]);

  useEffect(() => {
    setFilteredPayroll(
      payrollStatusFilter === "all"
        ? payrollRows
        : payrollRows.filter((p) => p.status === payrollStatusFilter)
    );
  }, [payrollStatusFilter, payrollRows]);

  useEffect(() => {
    setFilteredProjects(
      projectStatusFilter === "all"
        ? projects
        : projects.filter((p) => p.status === projectStatusFilter)
    );
  }, [projectStatusFilter, projects]);

  // Derived payroll totals
  const payrollTotals = {
    total: payrollRows.reduce((s, r) => s + r.net_salary, 0),
    paid: payrollRows.filter((r) => r.status === "paid").reduce((s, r) => s + r.net_salary, 0),
    pending: payrollRows.filter((r) => r.status !== "paid").reduce((s, r) => s + r.net_salary, 0),
  };

  const attendancePresentCount = filteredAttendance.filter((a) => ["present", "late"].includes(a.status)).length;
  const attendanceAbsentCount = filteredAttendance.filter((a) => a.status === "absent").length;
  const todayStr = new Date().toISOString().split("T")[0];

  // ── Export handlers ────────────────────────────────────────────

  const exportAttendance = () => {
    exportToCsv(`attendance_${todayStr}`, filteredAttendance.map((a) => ({
      "Employee":      a.full_name,
      "Code":          a.employee_code,
      "Designation":   a.designation ?? "",
      "Status":        a.status,
      "Working Hours": a.working_hours ?? "",
      "OT Hours":      a.overtime_hours,
      "Site":          a.site_name ?? "",
      "Date":          todayStr,
    })));
  };

  const exportEarnings = () => {
    const month = new Intl.DateTimeFormat(config.locale, { timeZone: config.timezone, month: "long", year: "numeric" }).format(new Date());
    exportToCsv(`earnings_${todayStr}`, filteredPayroll.map((p) => ({
      "Employee":      p.full_name,
      "Code":          p.employee_code,
      "Basic Salary":  p.basic_salary,
      "Present Days":  p.present_days,
      "Net Salary":    p.net_salary,
      "Status":        p.status,
      "Method":        p.payment_method,
      "Period":        month,
    })));
  };

  const exportProjects = () => {
    exportToCsv(`projects_${todayStr}`, filteredProjects.map((p) => ({
      "Project":         p.name,
      "Code":            p.code ?? "",
      "Status":          p.status,
      "Progress %":      p.progress_percentage,
      "Contract Value":  p.contract_value,
      "Budget":          p.budget,
      "Actual Cost":     p.actual_cost,
      "Budget Spent %":  p.budget > 0 ? Math.round((p.actual_cost / p.budget) * 100) : 0,
    })));
  };

  const exportSites = () => {
    exportToCsv(`sites_${todayStr}`, sites.map((s) => ({
      "Site":           s.name,
      "Location":       s.location ?? "",
      "Workers Today":  s.workersToday,
      "Projects":       s.projectCount,
      "Total Expenses": s.totalExpenses,
    })));
  };

  const exportDashboardSummary = () => {
    exportToCsv(`dashboard_summary_${todayStr}`, [
      { "Metric": "Total Employees",   "Value": stats.totalEmployees },
      { "Metric": "Present Today",     "Value": stats.presentToday },
      { "Metric": "Absent Today",      "Value": stats.absentToday },
      { "Metric": "Active Projects",   "Value": stats.activeProjects },
      { "Metric": "Low Stock Items",   "Value": stats.lowStockItems },
      { "Metric": "Pending Payroll",   "Value": stats.pendingPayroll },
      { "Metric": "Overdue Invoices",  "Value": stats.pendingInvoices },
    ]);
  };

  return (
    <div className="space-y-6">

      {/* ── Page Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("dashboard.title")}</h1>
          <p className="text-sm text-slate-400 mt-0.5">{t("dashboard.overview")}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {dateRangeLabel}
          </div>
          <Select value={chartPeriod} onValueChange={setChartPeriod}>
            <SelectTrigger className="h-8 w-28 text-xs border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">{t("dashboard.weekly")}</SelectItem>
              <SelectItem value="monthly">{t("dashboard.monthly")}</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            {t("common.filter")}
          </Button>
          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500" onClick={exportDashboardSummary}>
            <Download className="h-3.5 w-3.5" />
            {t("common.export")}
          </Button>
        </div>
      </div>

      {/* ── Stats Grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title={t("dashboard.totalEmployees")}
          value={stats.totalEmployees}
          subtitle={`${stats.presentToday} ${t("dashboard.presentToday").toLowerCase()}`}
          icon={Users}
          color="blue"
          trend={{ value: 3.2, positive: true }}
        />
        <StatsCard
          title={t("dashboard.presentToday")}
          value={stats.presentToday}
          subtitle={`${stats.absentToday} ${t("dashboard.absent").toLowerCase()}`}
          icon={Clock}
          color="green"
          trend={{ value: stats.totalEmployees > 0 ? Math.round((stats.presentToday / stats.totalEmployees) * 100) : 0, positive: true }}
        />
        <StatsCard
          title={t("dashboard.activeProjects")}
          value={stats.activeProjects}
          subtitle={t("dashboard.inProgress")}
          icon={FolderOpen}
          color="orange"
        />
        <StatsCard
          title={t("dashboard.lowStockItems")}
          value={stats.lowStockItems}
          subtitle={t("dashboard.needReorder")}
          icon={AlertTriangle}
          color="red"
          trend={stats.lowStockItems > 0 ? { value: stats.lowStockItems, positive: false } : undefined}
        />
        <StatsCard
          title={t("dashboard.pendingPayroll")}
          value={formatCurrency(stats.pendingPayroll)}
          subtitle={t("dashboard.thisMonth")}
          icon={DollarSign}
          color="purple"
        />
        <StatsCard
          title={t("dashboard.overdueInvoices")}
          value={stats.pendingInvoices}
          subtitle={t("dashboard.needAttention")}
          icon={FileText}
          color="red"
          trend={stats.pendingInvoices > 0 ? { value: stats.pendingInvoices, positive: false } : undefined}
        />
      </div>

      {/* ── Weekly Attendance Chart + Recent Activity ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="border-slate-100">
          <CardHeader className="pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-800">{t("dashboard.weeklyAttendance")}</CardTitle>
              <SectionActions onExport={() => exportToCsv(`weekly_attendance_${todayStr}`, attendanceData.map((d) => ({ Day: d.name, Present: d.present, Absent: d.absent })))} />
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={attendanceData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                  cursor={{ fill: "#f8fafc" }}
                />
                <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                <Bar dataKey="present" fill="#10b981" name={t("dashboard.present")} radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent"  fill="#f87171" name={t("dashboard.absent")}  radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <RecentActivity />
      </div>

      {/* ── Today's Individual Attendance ─────────────────────────── */}
      <Card className="border-slate-100">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
              <Clock className="h-4 w-4 text-blue-500" />
              {t("dashboard.todayAttendance")}
            </CardTitle>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Status summary chips */}
              <div className="flex gap-2 text-xs">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                  {t("dashboard.present")}: {attendancePresentCount}
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-500 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 inline-block" />
                  {t("dashboard.absent")}: {attendanceAbsentCount}
                </span>
              </div>
              {/* Status filter */}
              <Select value={attendanceStatusFilter} onValueChange={setAttendanceStatusFilter}>
                <SelectTrigger className="h-7 w-28 text-xs border-slate-200">
                  <SelectValue placeholder={t("dashboard.allStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("dashboard.allStatus")}</SelectItem>
                  <SelectItem value="present">{t("dashboard.present")}</SelectItem>
                  <SelectItem value="absent">{t("dashboard.absent")}</SelectItem>
                  <SelectItem value="late">{t("dashboard.late")}</SelectItem>
                  <SelectItem value="half_day">{t("dashboard.halfDay")}</SelectItem>
                  <SelectItem value="leave">{t("dashboard.leave")}</SelectItem>
                </SelectContent>
              </Select>
              <SectionActions onExport={exportAttendance} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-center py-8 text-sm text-slate-400">{t("dashboard.loading")}</p>
          ) : filteredAttendance.length === 0 ? (
            <p className="text-center py-8 text-sm text-slate-400">{t("dashboard.noAttendanceToday")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("employees.title")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("attendance.status")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.workingHrs")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.otHrs")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.site")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredAttendance.map((a) => (
                    <tr key={a.employee_id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{a.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{a.employee_code}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 capitalize">
                          {STATUS_ICON[a.status] || <Clock className="h-3.5 w-3.5 text-slate-400" />}
                          <span className={`text-xs font-medium ${
                            a.status === "present" ? "text-emerald-600" :
                            a.status === "absent"  ? "text-red-500" :
                            a.status === "late"    ? "text-yellow-600" : "text-slate-500"
                          }`}>{a.status.replace("_", " ")}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-sm">
                        {a.working_hours != null ? `${a.working_hours.toFixed(1)} hrs` : "—"}
                      </td>
                      <td className="px-4 py-3 text-blue-500 text-sm font-medium">
                        {a.overtime_hours > 0 ? `${a.overtime_hours} hrs` : "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{a.site_name || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Monthly Individual Earnings ───────────────────────────── */}
      <Card className="border-slate-100">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
              <Banknote className="h-4 w-4 text-emerald-500" />
              {t("dashboard.monthlyEarnings")} — {new Intl.DateTimeFormat(config.locale, { timeZone: config.timezone, month: "long", year: "numeric" }).format(new Date())}
            </CardTitle>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Summary chips */}
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                  {t("dashboard.total")}: {formatCurrency(payrollTotals.total)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium">
                  {t("dashboard.paid")}: {formatCurrency(payrollTotals.paid)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-500 font-medium">
                  {t("dashboard.pendingPayroll")}: {formatCurrency(payrollTotals.pending)}
                </span>
              </div>
              {/* Status filter */}
              <Select value={payrollStatusFilter} onValueChange={setPayrollStatusFilter}>
                <SelectTrigger className="h-7 w-28 text-xs border-slate-200">
                  <SelectValue placeholder={t("dashboard.allStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("dashboard.allStatus")}</SelectItem>
                  <SelectItem value="draft">{t("dashboard.draft")}</SelectItem>
                  <SelectItem value="approved">{t("dashboard.approved")}</SelectItem>
                  <SelectItem value="paid">{t("dashboard.paid")}</SelectItem>
                </SelectContent>
              </Select>
              <SectionActions onExport={exportEarnings} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-center py-8 text-sm text-slate-400">{t("dashboard.loading")}</p>
          ) : filteredPayroll.length === 0 ? (
            <p className="text-center py-8 text-sm text-slate-400">{t("dashboard.noPayrollThisMonth")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("employees.title")}</th>
                    <th className="text-right px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.basicSalary")}</th>
                    <th className="text-right px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.days")}</th>
                    <th className="text-right px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.netSalary")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("dashboard.method")}</th>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{t("attendance.status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredPayroll.map((p) => (
                    <tr key={p.employee_id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{p.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{p.employee_code}</p>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(p.basic_salary)}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{p.present_days}</td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatCurrency(p.net_salary)}</td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="capitalize text-xs">{p.payment_method}</Badge>
                      </td>
                      <td className="px-4 py-3">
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-orange-500" />
            <h2 className="text-sm font-semibold text-slate-800">{t("dashboard.projectProgress")}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Select value={projectStatusFilter} onValueChange={setProjectStatusFilter}>
              <SelectTrigger className="h-7 w-32 text-xs border-slate-200">
                <SelectValue placeholder={t("dashboard.allStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("dashboard.allStatus")}</SelectItem>
                <SelectItem value="active">{t("dashboard.approved")}</SelectItem>
                <SelectItem value="planning">Planning</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
              </SelectContent>
            </Select>
            <SectionActions onExport={exportProjects} />
          </div>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">{t("dashboard.loading")}</p>
        ) : filteredProjects.length === 0 ? (
          <Card className="border-slate-100">
            <CardContent className="py-8 text-center text-sm text-slate-400">{t("dashboard.noProjects")}</CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProjects.map((p) => {
              const spendPct = p.budget > 0 ? Math.min(100, Math.round((p.actual_cost / p.budget) * 100)) : 0;
              const overBudget = p.actual_cost > p.budget && p.budget > 0;
              return (
                <Card key={p.id} className="hover:shadow-md transition-all border-slate-100">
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

                    {/* Completion progress */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {t("dashboard.completion")}</span>
                        <span className="font-semibold text-slate-700">{p.progress_percentage}%</span>
                      </div>
                      <Progress value={p.progress_percentage} className="h-1.5" />
                    </div>

                    {/* Budget vs actual */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {t("dashboard.budgetSpent")}</span>
                        <span className={`font-semibold ${overBudget ? "text-red-500" : "text-slate-700"}`}>{spendPct}%</span>
                      </div>
                      <Progress
                        value={spendPct}
                        className={`h-1.5 ${overBudget ? "[&>div]:bg-red-500" : "[&>div]:bg-orange-400"}`}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div>
                        <p className="text-slate-400">{t("dashboard.contract")}</p>
                        <p className="font-semibold text-slate-700 mt-0.5">{formatCurrency(p.contract_value)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">{t("dashboard.budget")}</p>
                        <p className="font-semibold text-slate-700 mt-0.5">{formatCurrency(p.budget)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">{t("dashboard.spent")}</p>
                        <p className={`font-semibold mt-0.5 ${overBudget ? "text-red-500" : "text-emerald-700"}`}>{formatCurrency(p.actual_cost)}</p>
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-500" />
            <h2 className="text-sm font-semibold text-slate-800">{t("dashboard.activeSites")}</h2>
          </div>
          <SectionActions onExport={exportSites} />
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">{t("dashboard.loading")}</p>
        ) : sites.length === 0 ? (
          <Card className="border-slate-100">
            <CardContent className="py-8 text-center text-sm text-slate-400">{t("dashboard.noActiveSites")}</CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sites.map((s) => (
              <Card key={s.id} className="hover:shadow-md transition-all border-slate-100">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-4 w-4 text-blue-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-800 truncate">{s.name}</p>
                      {s.location && <p className="text-xs text-slate-400 truncate mt-0.5">{s.location}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 pt-2 border-t border-slate-100 text-xs text-center gap-1">
                    <div>
                      <p className="text-xl font-bold text-emerald-600">{s.workersToday}</p>
                      <p className="text-slate-400 mt-0.5 leading-tight">{t("dashboard.workersToday")}</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-orange-500">{s.projectCount}</p>
                      <p className="text-slate-400 mt-0.5 leading-tight">{t("dashboard.projects")}</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-700">{formatCurrency(s.totalExpenses)}</p>
                      <p className="text-slate-400 mt-0.5 leading-tight">{t("dashboard.expenses")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ── Workforce Activity Analytics ─────────────────────────── */}
      <div className="border-t border-slate-100 pt-6">
        <ActivityAnalytics />
      </div>
    </div>
  );
}
