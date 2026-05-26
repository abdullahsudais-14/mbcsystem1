"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceTracker } from "@/components/attendance/AttendanceTracker";
import { AttendanceReport } from "@/components/attendance/AttendanceReport";
import { AttendanceCalendar } from "@/components/attendance/AttendanceCalendar";
import { QRScanner } from "@/components/attendance/QRScanner";
import { useLanguage } from "@/hooks/useLanguage";

export default function AttendancePage() {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("attendance.title")}</h1>
        <p className="text-sm text-slate-500">{t("attendance.trackDesc")}</p>
      </div>

      <Tabs defaultValue="tracker">
        <TabsList>
          <TabsTrigger value="tracker">{t("attendance.clockInOut")}</TabsTrigger>
          <TabsTrigger value="qr">{t("attendance.qrScanner")}</TabsTrigger>
          <TabsTrigger value="report">{t("attendance.tabReport")}</TabsTrigger>
          <TabsTrigger value="calendar">{t("attendance.calendar")}</TabsTrigger>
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
