"use client";

import { useEffect, useState, useCallback } from "react";
import { MapPin, FolderOpen, TrendingUp, Users, Navigation, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface AssignedSite {
  id: string;
  name: string;
  location: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  lastVisit: string | null;
  visitCount: number;
  projects: ProjectItem[];
}

interface ProjectItem {
  id: string;
  name: string;
  code: string | null;
  status: string;
  progress_percentage: number;
  budget: number;
  actual_cost: number;
}

export function SiteProjects() {
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();

  const [sites,   setSites]   = useState<AssignedSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!profile?.employee_id || !tenantId) return;
    setLoading(true);

    // Get distinct sites from attendance records for this employee
    const { data: attData } = await supabase
      .from("attendance")
      .select("site_id, date")
      .eq("tenant_id", tenantId)
      .eq("employee_id", profile.employee_id)
      .not("site_id", "is", null)
      .order("date", { ascending: false });

    if (!attData || attData.length === 0) { setLoading(false); return; }

    // Build unique site IDs with metadata
    const siteMap: Record<string, { lastVisit: string; count: number }> = {};
    for (const a of attData) {
      if (!a.site_id) continue;
      if (!siteMap[a.site_id]) siteMap[a.site_id] = { lastVisit: a.date, count: 0 };
      siteMap[a.site_id].count++;
    }
    const siteIds = Object.keys(siteMap);

    // Fetch site details + projects at those sites in parallel
    const [siteRes, projRes] = await Promise.all([
      supabase.from("sites").select("id, name, location, status, latitude, longitude").in("id", siteIds),
      supabase.from("projects").select("id, name, code, status, progress_percentage, budget, actual_cost, site_id").eq("tenant_id", tenantId).in("site_id", siteIds),
    ]);

    const projectsBySite: Record<string, ProjectItem[]> = {};
    for (const p of (projRes.data || [])) {
      if (!p.site_id) continue;
      if (!projectsBySite[p.site_id]) projectsBySite[p.site_id] = [];
      projectsBySite[p.site_id].push(p as ProjectItem);
    }

    setSites((siteRes.data || []).map((s) => ({
      ...s,
      lastVisit: siteMap[s.id]?.lastVisit || null,
      visitCount: siteMap[s.id]?.count || 0,
      projects: projectsBySite[s.id] || [],
    })) as AssignedSite[]);

    setLoading(false);
  }, [profile, tenantId, supabase]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openMap = (site: AssignedSite) => {
    if (site.latitude && site.longitude) {
      window.open(`https://maps.google.com/?q=${site.latitude},${site.longitude}`, "_blank");
    } else if (site.location) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(site.location)}`, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center mb-4 border border-blue-100">
          <MapPin className="h-10 w-10 text-blue-400" />
        </div>
        <p className="font-semibold text-slate-600">No sites assigned yet</p>
        <p className="text-sm text-slate-400 mt-1">Sites will appear here once you check in at a location</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{sites.length} site{sites.length !== 1 ? "s" : ""} visited</p>
        <Badge variant="outline" className="text-xs border-slate-200">From attendance records</Badge>
      </div>

      {sites.map((site) => (
        <div key={site.id}>
          {/* ── Site card ────────────────────────────────────── */}
          <Card className={cn("border-slate-100 overflow-hidden", expanded === site.id ? "shadow-md" : "")}>
            <button
              className="w-full text-left"
              onClick={() => setExpanded(expanded === site.id ? null : site.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800 truncate">{site.name}</p>
                      <Badge className={`text-[10px] capitalize flex-shrink-0 ${
                        site.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"
                      } border`}>
                        {site.status}
                      </Badge>
                    </div>
                    {site.location && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{site.location}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {site.visitCount} visits
                      </span>
                      {site.lastVisit && (
                        <span className="flex items-center gap-1">
                          Last: {new Date(site.lastVisit).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <FolderOpen className="h-3 w-3" /> {site.projects.length} projects
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={cn("h-4 w-4 text-slate-300 transition-transform flex-shrink-0 mt-1", expanded === site.id ? "rotate-90" : "")} />
                </div>
              </CardContent>
            </button>

            {/* ── Expanded: map link + projects ──────────────── */}
            {expanded === site.id && (
              <div className="border-t border-slate-100">
                {/* Map button */}
                {(site.latitude || site.location) && (
                  <button
                    onClick={() => openMap(site)}
                    className="w-full flex items-center gap-2 px-4 py-3 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors border-b border-slate-100"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open in Maps
                    {site.latitude && (
                      <span className="font-mono text-[10px] text-slate-400 ml-1">
                        {site.latitude.toFixed(4)}, {site.longitude?.toFixed(4)}
                      </span>
                    )}
                  </button>
                )}

                {/* Projects at this site */}
                {site.projects.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-slate-400 text-center">No projects at this site</p>
                ) : (
                  <div className="px-4 py-3 space-y-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Projects</p>
                    {site.projects.map((p) => {
                      const overBudget = p.budget > 0 && p.actual_cost > p.budget;
                      const spendPct = p.budget > 0 ? Math.min(100, Math.round((p.actual_cost / p.budget) * 100)) : 0;
                      return (
                        <div key={p.id} className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-800 leading-snug">{p.name}</p>
                              {p.code && <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.code}</p>}
                            </div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${getStatusColor(p.status)}`}>
                              {p.status.replace("_", " ")}
                            </span>
                          </div>

                          {/* Progress */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-500">
                              <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Progress</span>
                              <span className="font-semibold">{p.progress_percentage}%</span>
                            </div>
                            <Progress value={p.progress_percentage} className="h-1.5" />
                          </div>

                          {/* Budget vs actual */}
                          {p.budget > 0 && (
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] text-slate-500">
                                <span>Budget spent</span>
                                <span className={`font-semibold ${overBudget ? "text-red-500" : "text-slate-700"}`}>{spendPct}%</span>
                              </div>
                              <Progress value={spendPct} className={`h-1.5 ${overBudget ? "[&>div]:bg-red-500" : "[&>div]:bg-orange-400"}`} />
                            </div>
                          )}

                          {p.budget > 0 && (
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div>
                                <p className="text-slate-400">Budget</p>
                                <p className="font-semibold text-slate-700">{formatCurrency(p.budget)}</p>
                              </div>
                              <div>
                                <p className="text-slate-400">Spent</p>
                                <p className={`font-semibold ${overBudget ? "text-red-500" : "text-emerald-700"}`}>{formatCurrency(p.actual_cost)}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      ))}
    </div>
  );
}
