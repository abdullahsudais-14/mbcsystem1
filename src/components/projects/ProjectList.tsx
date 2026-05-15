"use client";

import { useEffect, useState } from "react";
import { Plus, Search, FolderOpen } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { ProjectForm } from "./ProjectForm";
import type { Project } from "@/types";

interface ProjectRecord extends Project {
  clients: { name: string } | null;
}

export function ProjectList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const fetchProjects = async () => {
    if (!tenantId) return;
    setLoading(true);
    let query = supabase
      .from("projects")
      .select("*,clients(name)")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false });

    if (statusFilter !== "all") query = query.eq("status", statusFilter as "planning" | "active" | "on_hold" | "completed" | "cancelled");
    if (search) query = query.ilike("name", `%${search}%`);

    const { data } = await query;
    setProjects((data || []) as unknown as ProjectRecord[]);
    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, [tenantId, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2">
          <Input
            placeholder="Search projects..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="planning">Planning</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {(isAdmin() || isSupervisor()) && (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No projects found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link href={`/projects/${project.id}`} key={project.id}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">{project.name}</h3>
                      <p className="text-xs text-slate-400">{project.clients?.name || "Internal"}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                      {project.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Progress</span>
                      <span>{project.progress_percentage}%</span>
                    </div>
                    <Progress value={project.progress_percentage} className="h-1.5" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-slate-400">Contract Value</p>
                      <p className="font-semibold">{formatCurrency(project.contract_value)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Budget</p>
                      <p className="font-semibold">{formatCurrency(project.budget)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Start Date</p>
                      <p className="font-medium">{formatDate(project.start_date)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">End Date</p>
                      <p className="font-medium">{formatDate(project.end_date)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {showForm && (
        <ProjectForm onClose={() => setShowForm(false)} onSuccess={() => { setShowForm(false); fetchProjects(); }} />
      )}
    </div>
  );
}
