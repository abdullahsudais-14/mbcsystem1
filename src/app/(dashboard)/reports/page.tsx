import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceReport } from "@/components/attendance/AttendanceReport";

export const metadata = { title: "Reports - BuildCore Pro" };

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Reports & Analytics</h1>
        <p className="text-sm text-slate-500">Comprehensive reports across all modules</p>
      </div>

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance" className="mt-4">
          <AttendanceReport />
        </TabsContent>
        <TabsContent value="payroll" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>Payroll summary reports coming soon</p>
          </div>
        </TabsContent>
        <TabsContent value="inventory" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>Inventory valuation and movement reports coming soon</p>
          </div>
        </TabsContent>
        <TabsContent value="financial" className="mt-4">
          <div className="p-8 text-center text-slate-500">
            <p>P&L, balance sheet, and cash flow reports coming soon</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
