"use client";

import { useEffect, useState, useCallback } from "react";
import { Hammer, TrendingUp, Users, Clock, RefreshCw, BarChart3, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useRealtime } from "@/hooks/useRealtime";
import type { WorkEntry } from "@/components/attendance/WorkEntryModal";
import { CONSTRUCTION_UNITS } from "@/components/attendance/WorkEntryModal";

interface AttendanceWithWork {
  id: string;
  date: string;
  notes: string | null;
  working_hours: number | null;
  employees: { full_name: string; employee_code: string } | null;
}

interface AggregatedWork {
  type: string;
  unit: string;
  total: number;
  entries: number;
  employees: Set<string>;
  lastUpdated: string;
}

interface DailySummary {
  date: string;
  totalEntries: number;
  workers: number;
  workItems: Array<{ type: string; quantity: number; unit: string }>;
}

interface WorkProgressTrackerProps {
  projectId: string;
  siteId?: string | null;
}

function unitLabel(unit: string) {
  return CONSTRUCTION_UNITS.find((u) => u.value === unit)?.label.split(" — ")[0] ?? unit;
}

export function WorkProgressTracker({ projectId, siteId }: WorkProgressTrackerProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [rows, setRows] = useState<AttendanceWithWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchData = useCallback(async () => {
    if (!tenantId) return;
    setLoading(true);

    // If project has a site, filter by site_id; otherwise get all tenant attendance with work notes
    let query = supabase
      .from("attendance")
      .select("id,date,notes,working_hours,employees(full_name,employee_code)")
      .eq("tenant_id", tenantId)
      .not("notes", "is", null)
      .order("date", { ascending: false })
      .limit(200);

    if (siteId) {
      query = query.eq("site_id", siteId);
    }

    const { data } = await query;
    // Filter to those that have work tasks in their notes JSON
    const withWork = ((data || []) as AttendanceWithWork[]).filter((row) => {
      try {
        const parsed = JSON.parse(row.notes || "{}");
        return Array.isArray(parsed.tasks) && parsed.tasks.length > 0;
      } catch {
        return false;
      }
    });

    setRows(withWork);
    setLastRefresh(new Date());
    setLoading(false);
  }, [supabase, tenantId, siteId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time listener on attendance table
  useRealtime<{ id: string; notes: string | null; site_id: string | null }>(
    "attendance",
    tenantId,
    undefined, // onInsert – refresh
    () => fetchData(), // onUpdate – refresh on any update (clock-out work entry)
  );

  // Aggregate totals per work-type + unit
  const aggregated = (() => {
    const map = new Map<string, AggregatedWork>();
    rows.forEach((row) => {
      try {
        const parsed = JSON.parse(row.notes || "{}");
        const tasks: WorkEntry[] = parsed.tasks || [];
        const empName = (row.employees as { full_name: string } | null)?.full_name || "Unknown";
        tasks.forEach((t) => {
          if (!t.type || !t.quantity) return;
          const key = `${t.type}||${t.unit}`;
          const existing = map.get(key) || {
            type: t.type,
            unit: t.unit,
            total: 0,
            entries: 0,
            employees: new Set<string>(),
            lastUpdated: row.date,
          };
          existing.total += t.quantity;
          existing.entries += 1;
          existing.employees.add(empName);
          if (row.date > existing.lastUpdated) existing.lastUpdated = row.date;
          map.set(key, existing);
        });
      } catch {
        // skip malformed notes
      }
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  })();

  // Daily breakdown (last 7 days)
  const dailySummaries = (() => {
    const dayMap = new Map<string, DailySummary>();
    rows.forEach((row) => {
      try {
        const parsed = JSON.parse(row.notes || "{}");
        const tasks: WorkEntry[] = parsed.tasks || [];
        if (!tasks.length) return;
        const existing = dayMap.get(row.date) || {
          date: row.date,
          totalEntries: 0,
          workers: 0,
          workItems: [],
        };
        existing.totalEntries += tasks.length;
        existing.workers += 1;
        tasks.forEach((t) => {
          const wi = existing.workItems.find((w) => w.type === t.type && w.unit === t.unit);
          if (wi) wi.quantity += t.quantity;
          else existing.workItems.push({ type: t.type, quantity: t.quantity, unit: t.unit });
        });
        dayMap.set(row.date, existing);
      } catch {
        // skip
      }
    });
    return Array.from(dayMap.values())
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7);
  })();

  const totalWorkers = new Set(
    rows.map((r) => (r.employees as { full_name: string } | null)?.full_name).filter(Boolean)
  ).size;

  const totalHours = rows.reduce((s, r) => s + (r.working_hours || 0), 0);

  const today = new Date().toISOString().split("T")[0];
  const todayRows = rows.filter((r) => r.date === today);
  const todayWorkers = new Set(
    todayRows.map((r) => (r.employees as { full_name: string } | null)?.full_name)
  ).size;

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hammer className="h-4 w-4 text-orange-500" />
          <h3 className="font-semibold text-sm text-slate-800">Work Progress — Live</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            Real-time
          </span>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
        >
          <RefreshCw className="h-3 w-3" />
          {lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-orange-100">
          <CardContent className="p-3 text-center">
            <BarChart3 className="h-5 w-5 text-orange-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-slate-900">{aggregated.length}</p>
            <p className="text-xs text-slate-500">Work Types</p>
          </CardContent>
        </Card>
        <Card className="border-blue-100">
          <CardContent className="p-3 text-center">
            <Users className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-slate-900">{totalWorkers}</p>
            <p className="text-xs text-slate-500">Workers Logged</p>
          </CardContent>
        </Card>
        <Card className="border-green-100">
          <CardContent className="p-3 text-center">
            <TrendingUp className="h-5 w-5 text-green-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-slate-900">{todayWorkers}</p>
            <p className="text-xs text-slate-500">Active Today</p>
          </CardContent>
        </Card>
        <Card className="border-purple-100">
          <CardContent className="p-3 text-center">
            <Clock className="h-5 w-5 text-purple-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-slate-900">{totalHours.toFixed(1)}h</p>
            <p className="text-xs text-slate-500">Total Hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Aggregated work totals */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Cumulative Work Totals
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {aggregated.length === 0 ? (
            <div className="py-10 text-center">
              <Hammer className="h-10 w-10 text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No work entries yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Workers log their work when clocking out
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {aggregated.map((item) => (
                <div
                  key={`${item.type}-${item.unit}`}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100">
                      <Hammer className="h-3.5 w-3.5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{item.type}</p>
                      <p className="text-xs text-slate-400">
                        {item.entries} {item.entries === 1 ? "entry" : "entries"} &bull;{" "}
                        {item.employees.size} {item.employees.size === 1 ? "worker" : "workers"} &bull;{" "}
                        last {new Date(item.lastUpdated).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">{item.total.toLocaleString()}</p>
                    <p className="text-xs text-orange-600 font-medium">{unitLabel(item.unit)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily breakdown */}
      {dailySummaries.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              Daily Breakdown (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {dailySummaries.map((day) => {
                const isToday = day.date === today;
                return (
                  <div key={day.date} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-800">
                          {new Date(day.date + "T00:00:00").toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                        {isToday && (
                          <Badge variant="success" className="text-xs">Today</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {day.workers} workers
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {day.workItems.map((wi, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                        >
                          {wi.quantity.toLocaleString()} {unitLabel(wi.unit)} — {wi.type}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
