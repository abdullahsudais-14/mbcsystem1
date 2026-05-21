import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { EmployeeCard } from "@/components/employees/EmployeeCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Employee } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EmployeeDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: employee, error } = await supabase
    .from("employees")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !employee) notFound();

  const emp = employee as Employee;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Employee Details</h1>
        <p className="text-sm text-slate-500">View complete employee information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <EmployeeCard employee={emp} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Employment Details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-500">Type</p>
                <Badge variant="secondary" className="mt-1 capitalize">{emp.employment_type}</Badge>
              </div>
              <div>
                <p className="text-slate-500">Joining Date</p>
                <p className="font-medium mt-1">{formatDate(emp.joining_date)}</p>
              </div>
              <div>
                <p className="text-slate-500">Basic Salary</p>
                <p className="font-medium mt-1">{formatCurrency(emp.basic_salary)}/mo</p>
              </div>
              <div>
                <p className="text-slate-500">Daily Wage</p>
                <p className="font-medium mt-1">{formatCurrency(emp.daily_wage)}/day</p>
              </div>
            </CardContent>
          </Card>

          {(emp.bank_name || emp.bank_account) && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Bank Information</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Bank Name</p>
                  <p className="font-medium mt-1">{emp.bank_name || "—"}</p>
                </div>
                <div>
                  <p className="text-slate-500">Account Number</p>
                  <p className="font-medium mt-1 font-mono">{emp.bank_account || "—"}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {(emp.emergency_contact || emp.emergency_phone) && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Emergency Contact</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Contact Name</p>
                  <p className="font-medium mt-1">{emp.emergency_contact || "—"}</p>
                </div>
                <div>
                  <p className="text-slate-500">Phone</p>
                  <p className="font-medium mt-1">{emp.emergency_phone || "—"}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
