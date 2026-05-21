"use client";

import { useEffect, useState } from "react";
import { Plus, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";
import type { Milestone } from "@/types";

interface MilestoneTrackerProps {
  projectId: string;
}

export function MilestoneTracker({ projectId }: MilestoneTrackerProps) {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", due_date: "", status: "pending" as const });

  const fetchMilestones = async () => {
    const { data } = await supabase.from("milestones").select("*").eq("project_id", projectId).order("due_date");
    setMilestones((data || []) as Milestone[]);
  };

  useEffect(() => { fetchMilestones(); }, [projectId]);

  const handleAdd = async () => {
    if (!tenantId || !formData.name.trim()) return;
    const { error } = await supabase.from("milestones").insert({ ...formData, tenant_id: tenantId, project_id: projectId });
    if (error) toast.error("Failed");
    else { toast.success("Milestone added"); setShowForm(false); fetchMilestones(); }
  };

  const updateStatus = async (id: string, status: Milestone["status"]) => {
    await supabase.from("milestones").update({ status, completion_date: status === "completed" ? new Date().toISOString().split("T")[0] : null }).eq("id", id);
    fetchMilestones();
  };

  const statusIcon = (status: string) => {
    if (status === "completed") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "delayed") return <AlertCircle className="h-4 w-4 text-red-500" />;
    if (status === "in_progress") return <Clock className="h-4 w-4 text-blue-500" />;
    return <Clock className="h-4 w-4 text-slate-400" />;
  };

  const completed = milestones.filter((m) => m.status === "completed").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{completed}/{milestones.length} milestones completed</p>
          <Progress value={milestones.length ? (completed / milestones.length) * 100 : 0} className="w-48 h-1.5 mt-1" />
        </div>
        {(isAdmin() || isSupervisor()) && (
          <Button onClick={() => setShowForm(true)} size="sm" className="gap-1">
            <Plus className="h-4 w-4" />
            Add Milestone
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {milestones.map((m) => (
          <Card key={m.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  {statusIcon(m.status)}
                  <div className="flex-1">
                    <p className="font-medium text-sm">{m.name}</p>
                    {m.description && <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>}
                    <p className="text-xs text-slate-400 mt-1">Due: {formatDate(m.due_date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(m.status)}`}>
                    {m.status.replace("_", " ")}
                  </span>
                  {(isAdmin() || isSupervisor()) && m.status !== "completed" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(m.id, "completed")} className="h-7 text-xs">
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {milestones.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">No milestones yet</p>
        )}
      </div>

      {showForm && (
        <Dialog open onOpenChange={() => setShowForm(false)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Milestone</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Name *</Label>
                <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} rows={2} />
              </div>
              <div className="space-y-1">
                <Label>Due Date</Label>
                <Input type="date" value={formData.due_date} onChange={(e) => setFormData(p => ({ ...p, due_date: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleAdd}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
