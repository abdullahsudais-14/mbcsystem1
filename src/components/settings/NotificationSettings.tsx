"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

interface NotifPrefs {
  attendance_alerts: boolean;
  payroll_reminders: boolean;
  low_stock_alerts: boolean;
  invoice_due_alerts: boolean;
  project_updates: boolean;
  email_notifications: boolean;
}

export function NotificationSettings() {
  const { t } = useLanguage();
  const [prefs, setPrefs] = useState<NotifPrefs>({
    attendance_alerts: true,
    payroll_reminders: true,
    low_stock_alerts: true,
    invoice_due_alerts: true,
    project_updates: true,
    email_notifications: false,
  });
  const [loading, setLoading] = useState(false);

  const toggle = (key: keyof NotifPrefs) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const handleSave = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    setLoading(false);
    toast.success(t("notifications.saved"));
  };

  const settings: { key: keyof NotifPrefs; labelKey: string; descKey: string }[] = [
    { key: "attendance_alerts", labelKey: "notifications.attendanceAlerts", descKey: "notifications.attendanceAlertsDesc" },
    { key: "payroll_reminders", labelKey: "notifications.payrollReminders", descKey: "notifications.payrollRemindersDesc" },
    { key: "low_stock_alerts", labelKey: "notifications.lowStockAlerts", descKey: "notifications.lowStockAlertsDesc" },
    { key: "invoice_due_alerts", labelKey: "notifications.invoiceDueAlerts", descKey: "notifications.invoiceDueAlertsDesc" },
    { key: "project_updates", labelKey: "notifications.projectUpdates", descKey: "notifications.projectUpdatesDesc" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">{t("notifications.preferences")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {settings.map(({ key, labelKey, descKey }, i) => (
          <div key={key}>
            <div className="flex items-center justify-between py-2">
              <div>
                <Label className="font-medium">{t(labelKey)}</Label>
                <p className="text-xs text-slate-500 mt-0.5">{t(descKey)}</p>
              </div>
              <Switch checked={prefs[key]} onCheckedChange={() => toggle(key)} />
            </div>
            {i < settings.length - 1 && <Separator />}
          </div>
        ))}

        <Separator />
        <div className="flex items-center justify-between py-2">
          <div>
            <Label className="font-medium">{t("notifications.emailNotifications")}</Label>
            <p className="text-xs text-slate-500 mt-0.5">{t("notifications.emailNotifDesc")}</p>
          </div>
          <Switch checked={prefs.email_notifications} onCheckedChange={() => toggle("email_notifications")} />
        </div>

        <Button onClick={handleSave} loading={loading}>{t("notifications.savePreferences")}</Button>
      </CardContent>
    </Card>
  );
}
