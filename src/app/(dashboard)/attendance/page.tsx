import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceTracker } from "@/components/attendance/AttendanceTracker";
import { AttendanceReport } from "@/components/attendance/AttendanceReport";
import { AttendanceCalendar } from "@/components/attendance/AttendanceCalendar";
import { QRScanner } from "@/components/attendance/QRScanner";

export const metadata = { title: "Attendance - BuildCore Pro" };

export default function AttendancePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Attendance</h1>
        <p className="text-sm text-slate-500">Track employee attendance with GPS</p>
      </div>

      <Tabs defaultValue="tracker">
        <TabsList>
          <TabsTrigger value="tracker">Clock In/Out</TabsTrigger>
          <TabsTrigger value="qr">QR Scanner</TabsTrigger>
          <TabsTrigger value="report">Report</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
        </TabsList>
        <TabsContent value="tracker" className="mt-4">
          <div className="max-w-md">
            <AttendanceTracker />
          </div>
        </TabsContent>
        <TabsContent value="qr" className="mt-4">
          <div className="max-w-md">
            <QRScanner />
          </div>
        </TabsContent>
        <TabsContent value="report" className="mt-4">
          <AttendanceReport />
        </TabsContent>
        <TabsContent value="calendar" className="mt-4">
          <div className="max-w-lg">
            <AttendanceCalendar />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
