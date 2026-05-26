"use client";

import { Phone, Mail, MapPin, Calendar, Briefcase } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials, getStatusColor, formatDate, formatCurrency } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import type { Employee } from "@/types";

interface EmployeeCardProps {
  employee: Employee;
}

export function EmployeeCard({ employee }: EmployeeCardProps) {
  const { t } = useLanguage();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-orange-100 text-orange-700 font-semibold">
              {getInitials(employee.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900 truncate">{employee.full_name}</h3>
                <p className="text-xs text-slate-500 font-mono">{employee.employee_code}</p>
              </div>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                {employee.status}
              </span>
            </div>

            <div className="mt-3 space-y-1.5">
              {employee.designation && (
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Briefcase className="h-3 w-3 text-slate-400" />
                  {employee.designation}
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone className="h-3 w-3 text-slate-400" />
                {employee.phone}
              </div>
              {employee.email && (
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Mail className="h-3 w-3 text-slate-400" />
                  {employee.email}
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Calendar className="h-3 w-3 text-slate-400" />
                {t("employees.joinedLabel")} {formatDate(employee.joining_date)}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Badge variant="secondary" className="text-xs capitalize">
                {employee.employment_type}
              </Badge>
              <span className="text-xs text-slate-500">
                {employee.employment_type === "daily"
                  ? `${formatCurrency(employee.daily_wage)}${t("employees.perDay")}`
                  : `${formatCurrency(employee.basic_salary)}${t("employees.perMonth")}`}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
