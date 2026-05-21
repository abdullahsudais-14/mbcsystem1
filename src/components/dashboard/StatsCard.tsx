import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Info, TrendingUp, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; positive: boolean };
  color?: "orange" | "blue" | "green" | "red" | "purple" | "teal";
}

const COLOR_MAP = {
  orange: "bg-orange-100 text-orange-600",
  blue:   "bg-blue-100 text-blue-600",
  green:  "bg-emerald-100 text-emerald-600",
  red:    "bg-red-100 text-red-600",
  purple: "bg-purple-100 text-purple-600",
  teal:   "bg-teal-100 text-teal-600",
};

export function StatsCard({ title, value, subtitle, icon: Icon, trend, color = "orange" }: StatsCardProps) {
  return (
    <Card className="hover:shadow-md transition-all border-slate-100">
      <CardContent className="p-5">
        {/* Row 1: icon + info */}
        <div className="flex items-center justify-between mb-4">
          <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", COLOR_MAP[color])}>
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <Info className="h-4 w-4 text-slate-300" />
        </div>

        {/* Label */}
        <p className="text-xs font-medium text-slate-500 mb-1">{title}</p>

        {/* Value */}
        <p className="text-2xl font-bold text-slate-900 leading-none">{value}</p>

        {/* Trend pill + subtitle */}
        {(trend || subtitle) && (
          <div className="flex items-center gap-2 mt-2.5">
            {trend && (
              <span className={cn(
                "inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold",
                trend.positive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
              )}>
                {trend.positive
                  ? <TrendingUp className="h-2.5 w-2.5" />
                  : <TrendingDown className="h-2.5 w-2.5" />}
                {Math.abs(trend.value)}%
              </span>
            )}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
