import { ProjectList } from "@/components/projects/ProjectList";
import { PlanGate } from "@/components/plan/PlanGate";

export const metadata = { title: "Projects - BuildCore Pro" };

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Projects</h1>
        <p className="text-sm text-slate-500">Manage construction projects, BOQ, and milestones</p>
      </div>
      <PlanGate requiredPlan="starter" feature="Projects">
        <ProjectList />
      </PlanGate>
    </div>
  );
}
