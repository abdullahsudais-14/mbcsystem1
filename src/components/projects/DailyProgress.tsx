"use client";

import { useEffect, useState } from "react";
import { Plus, Cloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { DailyProgress as DailyProgressType } from "@/types";

interface DailyProgressProps {
  projectId: string;
}

export function DailyProgress({ projectId }: DailyProgressProps) {
  const supabase = useSupabase();
  const { tenantId, profile, isAdmin, isSupervisor } = useAuth();
  const [reports, setReports] = useState<DailyProgressType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], work_done: "", progress_percentage: 0, weather: "", workers_count: 0, issues: "" });

  const fetchReports = async () => {
    const { data } = await supabase.from("daily_progress").select("*").eq("project_id", projectId).order("date", { ascending: false });
    setReports((data || []) as DailyProgressType[]);
  };

  useEffect(() => { fetchReports(); }, [projectId]);

  const handleSubmit = async () => {
    if (!tenantId || !form.work_done.trim()) return;
    const { error } = await supabase.from("daily_progress").insert({
      ...form,
      tenant_id: tenantId,
      project_id: projectId,
      created_by: profile?.id,
    });
    if (error) toast.error("Failed: " + error.message);
    else { toast.success("Progress report saved"); setShowForm(false); fetchReports(); }
  };

  return (
    <div className="space-y-4">
      {(isAdmin() || isSupervisor()) && (
        <div className="flex justify-end">
          <Button onClick={() => setShowForm(true)} size="sm" className="gap-1">
            <Plus className="h-4 w-4" />
            Add Progress
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {reports.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <p className="font-medium text-sm">{formatDate(r.date)}</p>
                <div className="flex items-center gap-2">
                  {r.weather && (
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Cloud className="h-3 w-3" />
                      {r.weather}
                    </div>
                  )}
                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                    {r.progress_percentage}%
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-700">{r.work_done}</p>
              {r.issues && <p className="text-xs text-red-500 mt-1">Issues: {r.issues}</p>}
              <p className="text-xs text-slate-400 mt-1">Workers: {r.workers_count}</p>
            </CardContent>
          </Card>
        ))}
        {reports.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No progress reports yet</p>}
      </div>

      {showForm && (
        <Dialog open onOpenChange={() => setShowForm(false)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Daily Progress Report</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Date *</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label>Progress %</Label>
                  <Input type="number" min="0" max="100" value={form.progress_percentage} onChange={(e) => setForm(p => ({ ...p, progress_percentage: Number(e.target.value) }))} />
                </div>
                <div className="space-y-1">
                  <Label>Workers Count</Label>
                  <Input type="number" value={form.workers_count} onChange={(e) => setForm(p => ({ ...p, workers_count: Number(e.target.value) }))} />
                </div>
                <div className="space-y-1">
                  <Label>Weather</Label>
                  <Input placeholder="Sunny, Rainy..." value={form.weather} onChange={(e) => setForm(p => ({ ...p, weather: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Work Done *</Label>
                <Textarea placeholder="Describe work completed today..." value={form.work_done} onChange={(e) => setForm(p => ({ ...p, work_done: e.target.value }))} rows={3} />
              </div>
              <div className="space-y-1">
                <Label>Issues / Blockers</Label>
                <Textarea placeholder="Any issues or blockers..." value={form.issues} onChange={(e) => setForm(p => ({ ...p, issues: e.target.value }))} rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleSubmit}>Save Report</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
