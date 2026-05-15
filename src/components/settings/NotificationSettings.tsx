"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
    toast.success("Notification preferences saved!");
  };

  const settings = [
    { key: "attendance_alerts" as const, label: "Attendance Alerts", desc: "Get notified when employees are late or absent" },
    { key: "payroll_reminders" as const, label: "Payroll Reminders", desc: "Monthly payroll processing reminders" },
    { key: "low_stock_alerts" as const, label: "Low Stock Alerts", desc: "Notify when materials fall below minimum stock" },
    { key: "invoice_due_alerts" as const, label: "Invoice Due Alerts", desc: "Notifications for overdue invoices" },
    { key: "project_updates" as const, label: "Project Updates", desc: "Daily progress and milestone notifications" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Notification Preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {settings.map(({ key, label, desc }, i) => (
          <div key={key}>
            <div className="flex items-center justify-between py-2">
              <div>
                <Label className="font-medium">{label}</Label>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
              <Switch checked={prefs[key]} onCheckedChange={() => toggle(key)} />
            </div>
            {i < settings.length - 1 && <Separator />}
          </div>
        ))}

        <Separator />
        <div className="flex items-center justify-between py-2">
          <div>
            <Label className="font-medium">Email Notifications</Label>
            <p className="text-xs text-slate-500 mt-0.5">Receive alerts via email in addition to in-app</p>
          </div>
          <Switch checked={prefs.email_notifications} onCheckedChange={() => toggle("email_notifications")} />
        </div>

        <Button onClick={handleSave} loading={loading}>Save Preferences</Button>
      </CardContent>
    </Card>
  );
}
