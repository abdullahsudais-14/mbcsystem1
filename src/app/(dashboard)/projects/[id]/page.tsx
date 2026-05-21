import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BOQManager } from "@/components/projects/BOQManager";
import { MilestoneTracker } from "@/components/projects/MilestoneTracker";
import { DailyProgress } from "@/components/projects/DailyProgress";
import { BudgetTracker } from "@/components/projects/BudgetTracker";
import { WorkProgressTracker } from "@/components/projects/WorkProgressTracker";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import type { Project } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*,clients(name),sites(name,id)")
    .eq("id", id)
    .single();

  if (error || !project) notFound();

  const p = project as Project & {
    clients: { name: string } | null;
    sites: { name: string; id: string } | null;
  };

  const siteId = (p as any).sites?.id ?? null;

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{p.name}</h1>
          <p className="text-sm text-slate-500">
            {(p as any).clients?.name || "Internal"} &bull; {(p as any).sites?.name || "No site"}
          </p>
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(p.status)}`}>
          {p.status.replace("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <BudgetTracker project={p} />
        </div>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500">Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-500">
              Start: <span className="font-medium text-slate-700">{formatDate(p.start_date)}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              End: <span className="font-medium text-slate-700">{formatDate(p.end_date)}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="work-progress" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="work-progress">Work Progress</TabsTrigger>
          <TabsTrigger value="boq">BOQ</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="progress">Daily Progress</TabsTrigger>
        </TabsList>
        <TabsContent value="work-progress" className="mt-4 w-full">
          <WorkProgressTracker projectId={id} siteId={siteId} />
        </TabsContent>
        <TabsContent value="boq" className="mt-4 w-full">
          <BOQManager projectId={id} />
        </TabsContent>
        <TabsContent value="milestones" className="mt-4 w-full">
          <MilestoneTracker projectId={id} />
        </TabsContent>
        <TabsContent value="progress" className="mt-4 w-full">
          <DailyProgress projectId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
