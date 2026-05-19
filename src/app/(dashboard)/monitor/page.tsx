import { EmployeeMonitor } from "@/components/dashboard/EmployeeMonitor";

export const metadata = { title: "Field Monitor" };

export default function MonitorPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">Field Monitor</h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time attendance, GPS location and activity status for all employees.
        </p>
      </div>
      <EmployeeMonitor />
    </div>
  );
}
