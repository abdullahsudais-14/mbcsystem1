"use client";

import { ProjectList } from "@/components/projects/ProjectList";
import { PlanGate } from "@/components/plan/PlanGate";
import { useLanguage } from "@/hooks/useLanguage";

export default function ProjectsPage() {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("projects.title")}</h1>
        <p className="text-sm text-slate-500">{t("projects.manageDesc")}</p>
      </div>
      <PlanGate requiredPlan="starter" feature="Projects">
        <ProjectList />
      </PlanGate>
    </div>
  );
}
