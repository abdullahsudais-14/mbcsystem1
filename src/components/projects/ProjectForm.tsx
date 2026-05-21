"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { projectSchema, type ProjectInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Client, Site } from "@/types";

interface ProjectFormProps {
  project?: Partial<ProjectInput & { id: string }> | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ProjectForm({ project, onClose, onSuccess }: ProjectFormProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema) as unknown as Resolver<ProjectInput>,
    defaultValues: {
      status: "planning",
      contract_value: 0,
      budget: 0,
      ...project,
    },
  });

  useEffect(() => {
    if (!tenantId) return;
    Promise.all([
      supabase.from("clients").select("*").eq("tenant_id", tenantId).eq("is_active", true),
      supabase.from("sites").select("*").eq("tenant_id", tenantId).eq("status", "active"),
    ]).then(([c, s]) => {
      if (c.data) setClients(c.data as Client[]);
      if (s.data) setSites(s.data as Site[]);
    });
  }, [tenantId, supabase]);

  const onSubmit = async (data: ProjectInput) => {
    if (!tenantId) return;
    setLoading(true);
    const payload = { ...data, tenant_id: tenantId };
    const { error } = project?.id
      ? await supabase.from("projects").update(payload).eq("id", project.id)
      : await supabase.from("projects").insert(payload);
    setLoading(false);
    if (error) toast.error("Failed: " + error.message);
    else { toast.success("Project saved!"); onSuccess(); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{project?.id ? "Edit Project" : "New Project"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <Label>Project Name *</Label>
              <Input {...register("name")} placeholder="Commercial Building Phase 1" />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Project Code</Label>
              <Input {...register("code")} placeholder="PRJ-001" />
            </div>
            <div className="space-y-1">
              <Label>Status *</Label>
              <Select onValueChange={(v) => setValue("status", v as ProjectInput["status"])} defaultValue="planning">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Client</Label>
              <Select onValueChange={(v) => setValue("client_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                <SelectContent>
                  {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Site</Label>
              <Select onValueChange={(v) => setValue("site_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select site" /></SelectTrigger>
                <SelectContent>
                  {sites.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Start Date</Label>
              <Input {...register("start_date")} type="date" />
            </div>
            <div className="space-y-1">
              <Label>End Date</Label>
              <Input {...register("end_date")} type="date" />
            </div>
            <div className="space-y-1">
              <Label>Contract Value</Label>
              <Input {...register("contract_value")} type="number" step="0.01" />
            </div>
            <div className="space-y-1">
              <Label>Budget</Label>
              <Input {...register("budget")} type="number" step="0.01" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Description</Label>
              <Textarea {...register("description")} placeholder="Project description..." rows={3} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save Project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
