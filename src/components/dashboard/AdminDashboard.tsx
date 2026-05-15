"use client";

import { useEffect, useState } from "react";
import { Users, Clock, DollarSign, Package, FolderOpen, AlertTriangle, TrendingUp, FileText } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { RecentActivity } from "./RecentActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from "recharts";

interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  activeProjects: number;
  lowStockItems: number;
  pendingInvoices: number;
  monthlyRevenue: number;
  pendingPayroll: number;
}

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export function AdminDashboard() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    activeProjects: 0,
    lowStockItems: 0,
    pendingInvoices: 0,
    monthlyRevenue: 0,
    pendingPayroll: 0,
  });
  const [attendanceData, setAttendanceData] = useState<Array<{ name: string; present: number; absent: number }>>([]);
  const [revenueData, setRevenueData] = useState<Array<{ name: string; revenue: number }>>([]);

  useEffect(() => {
    if (!tenantId) return;

    const fetchStats = async () => {
      const today = new Date().toISOString().split("T")[0];
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      const [empResult, attResult, projectResult, stockResult, invoiceResult, payrollResult] = await Promise.all([
        supabase.from("employees").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("attendance").select("status", { count: "exact" }).eq("tenant_id", tenantId).eq("date", today),
        supabase.from("projects").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("materials").select("id,quantity,min_quantity").eq("tenant_id", tenantId).eq("is_active", true),
        supabase.from("invoices").select("total_amount,balance").eq("tenant_id", tenantId).eq("status", "overdue"),
        supabase.from("payroll").select("net_salary").eq("tenant_id", tenantId).eq("month", currentMonth).eq("year", currentYear).eq("status", "draft"),
      ]);

      const lowStock = (stockResult.data || []).filter((m) => m.quantity <= m.min_quantity).length;
      const pendingAmount = (payrollResult.data || []).reduce((sum, p) => sum + p.net_salary, 0);
      const overdueAmount = (invoiceResult.data || []).reduce((sum, i) => sum + i.balance, 0);

      const attendanceByStatus = (attResult.data || []).reduce((acc: Record<string, number>, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
      }, {});

      setStats({
        totalEmployees: empResult.count || 0,
        presentToday: attendanceByStatus["present"] || 0,
        absentToday: attendanceByStatus["absent"] || 0,
        activeProjects: projectResult.count || 0,
        lowStockItems: lowStock,
        pendingInvoices: invoiceResult.data?.length || 0,
        monthlyRevenue: overdueAmount,
        pendingPayroll: pendingAmount,
      });
    };

    const fetchChartData = async () => {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];
        const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

        const { data } = await supabase
          .from("attendance")
          .select("status")
          .eq("tenant_id", tenantId)
          .eq("date", dateStr);

        const present = data?.filter((a) => a.status === "present").length || 0;
        const absent = data?.filter((a) => a.status === "absent").length || 0;

        days.push({ name: dayName, present, absent });
      }
      setAttendanceData(days);
    };

    fetchStats();
    fetchChartData();
  }, [tenantId, supabase]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Welcome back! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Employees"
          value={stats.totalEmployees}
          subtitle={`${stats.presentToday} present today`}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Present Today"
          value={stats.presentToday}
          subtitle={`${stats.absentToday} absent`}
          icon={Clock}
          color="green"
        />
        <StatsCard
          title="Active Projects"
          value={stats.activeProjects}
          icon={FolderOpen}
          color="orange"
        />
        <StatsCard
          title="Low Stock Items"
          value={stats.lowStockItems}
          subtitle="Need reorder"
          icon={AlertTriangle}
          color="red"
        />
        <StatsCard
          title="Pending Payroll"
          value={formatCurrency(stats.pendingPayroll)}
          subtitle="This month"
          icon={DollarSign}
          color="purple"
        />
        <StatsCard
          title="Overdue Invoices"
          value={stats.pendingInvoices}
          subtitle="Need attention"
          icon={FileText}
          color="red"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Weekly Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="present" fill="#10b981" name="Present" radius={[2, 2, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <RecentActivity />
      </div>
    </div>
  );
}
