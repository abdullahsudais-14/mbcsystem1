import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import type { Project } from "@/types";

interface BudgetTrackerProps {
  project: Project;
}

export function BudgetTracker({ project }: BudgetTrackerProps) {
  const budgetUsed = project.budget > 0 ? (project.actual_cost / project.budget) * 100 : 0;
  const contractBilled = project.contract_value > 0 ? ((project.contract_value - project.budget) / project.contract_value) * 100 : 0;
  const isOverBudget = project.actual_cost > project.budget;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Budget Tracker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xs text-slate-400">Contract Value</p>
            <p className="font-bold text-sm">{formatCurrency(project.contract_value)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Budget</p>
            <p className="font-bold text-sm">{formatCurrency(project.budget)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Actual Cost</p>
            <p className={`font-bold text-sm ${isOverBudget ? "text-red-600" : "text-green-600"}`}>
              {formatCurrency(project.actual_cost)}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500">Budget Utilization</span>
              <span className={`font-medium ${isOverBudget ? "text-red-500" : "text-slate-700"}`}>
                {budgetUsed.toFixed(1)}%
              </span>
            </div>
            <Progress value={Math.min(budgetUsed, 100)} className={isOverBudget ? "[&>div]:bg-red-500" : ""} />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500">Project Progress</span>
              <span className="font-medium">{project.progress_percentage}%</span>
            </div>
            <Progress value={project.progress_percentage} />
          </div>
        </div>

        {isOverBudget && (
          <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-700">
              Over budget by <strong>{formatCurrency(project.actual_cost - project.budget)}</strong>
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-slate-400">Remaining Budget</p>
            <p className={`font-semibold ${project.budget - project.actual_cost < 0 ? "text-red-500" : "text-green-600"}`}>
              {formatCurrency(project.budget - project.actual_cost)}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Gross Margin</p>
            <p className="font-semibold">
              {formatCurrency(project.contract_value - project.actual_cost)}
              <span className="text-slate-400 ml-1">
                ({project.contract_value > 0 ? (((project.contract_value - project.actual_cost) / project.contract_value) * 100).toFixed(1) : "0"}%)
              </span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
