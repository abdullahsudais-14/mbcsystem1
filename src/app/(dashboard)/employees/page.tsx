import { EmployeeList } from "@/components/employees/EmployeeList";

export const metadata = { title: "Employees - BuildCore Pro" };

export default function EmployeesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Employees</h1>
        <p className="text-sm text-slate-500">Manage your workforce</p>
      </div>
      <EmployeeList />
    </div>
  );
}
