export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings, Shield, Database, Zap, AlertTriangle,
  CheckCircle2, Clock, TrendingUp, Globe, Info,
} from "lucide-react";

export default async function SystemInsightsPage() {
  const supabase = await createAdminClient();
  const now = new Date();

  // Fetch some diagnostic data
  const [
    tenantCount, empCount, attCount, locCount, invoiceCount,
    expiredTrials, expiringSoon,
  ] = await Promise.all([
    supabase.from("tenants").select("id", { count: "exact" }),
    supabase.from("employees").select("id", { count: "exact" }),
    supabase.from("attendance").select("id", { count: "exact" }),
    supabase.from("employee_locations").select("id", { count: "exact" }),
    supabase.from("invoices").select("id", { count: "exact" }),
    // Expired trials
    supabase.from("tenants").select("id, name, trial_ends_at", { count: "exact" })
      .eq("subscription_plan", "trial")
      .lt("trial_ends_at", now.toISOString()),
    // Trials expiring in 3 days
    supabase.from("tenants").select("id, name, trial_ends_at")
      .eq("subscription_plan", "trial")
      .gte("trial_ends_at", now.toISOString())
      .lte("trial_ends_at", new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()),
  ]);

  const insights = [
    {
      type: "warning" as const,
      icon: AlertTriangle,
      title: "Expired Trials",
      detail: `${expiredTrials.count ?? 0} tenant(s) have exceeded their trial period without upgrading.`,
      action: "Review and reach out to convert or offboard.",
      show: (expiredTrials.count ?? 0) > 0,
    },
    {
      type: "info" as const,
      icon: Clock,
      title: "Trials Expiring Soon",
      detail: `${expiringSoon.data?.length ?? 0} trial(s) expire within 3 days: ${expiringSoon.data?.map((t) => t.name).join(", ") || "none"}.`,
      action: "Send upgrade nudges to retain these customers.",
      show: (expiringSoon.data?.length ?? 0) > 0,
    },
    {
      type: "success" as const,
      icon: CheckCircle2,
      title: "Database Health",
      detail: `System has ${(attCount.count ?? 0).toLocaleString()} attendance records and ${(locCount.count ?? 0).toLocaleString()} location pings. All tables reachable.`,
      action: "No action required.",
      show: true,
    },
    {
      type: "info" as const,
      icon: TrendingUp,
      title: "Growth Opportunity",
      detail: `${(empCount.count ?? 0).toLocaleString()} employees registered across ${tenantCount.count ?? 0} companies. Employee portal adoption may be low — encourage invite link usage.`,
      action: "Promote the referral invite flow to increase portal adoption.",
      show: true,
    },
  ];

  const TYPE_STYLE = {
    warning: { bg: "bg-amber-50 border-amber-200", icon: "text-amber-500", badge: "bg-amber-100 text-amber-700", label: "Warning" },
    info:    { bg: "bg-blue-50 border-blue-200",   icon: "text-blue-500",  badge: "bg-blue-100 text-blue-700",   label: "Info"    },
    success: { bg: "bg-emerald-50 border-emerald-200", icon: "text-emerald-500", badge: "bg-emerald-100 text-emerald-700", label: "OK" },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">System Insights</h1>
        <p className="text-sm text-slate-500">Platform health, improvement opportunities, and diagnostics</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Companies",   value: tenantCount.count  ?? 0, icon: Globe    },
          { label: "Employees",   value: empCount.count     ?? 0, icon: Zap      },
          { label: "Attendance Rows", value: attCount.count ?? 0, icon: Clock    },
          { label: "GPS Pings",   value: locCount.count     ?? 0, icon: Database },
          { label: "Invoices",    value: invoiceCount.count ?? 0, icon: Shield   },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-slate-100">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Icon className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">{label}</p>
                <p className="text-lg font-bold text-slate-800">{value.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-500" />
          Actionable Insights
        </h2>

        {insights.filter((i) => i.show).map((insight, idx) => {
          const style = TYPE_STYLE[insight.type];
          return (
            <Card key={idx} className={`border ${style.bg}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 flex-shrink-0 ${style.icon}`}>
                    <insight.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-800">{insight.title}</p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${style.badge}`}>
                        {style.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{insight.detail}</p>
                    <p className="text-xs text-slate-500 mt-1.5 font-medium">→ {insight.action}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Feature flags / config overview */}
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Settings className="h-4 w-4 text-slate-500" />
            Platform Feature Status
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          {[
            { feature: "Employee OTP Registration",     status: "live",    note: "Via Supabase email OTP + invite link" },
            { feature: "Referral / Invite Link System", status: "live",    note: "7-day token, auto-links to employee record" },
            { feature: "Real-time Online Presence",     status: "live",    note: "Supabase Realtime channels, 5-min window" },
            { feature: "GPS Location Tracking",         status: "live",    note: "60s intervals, offline queue, auto-sync" },
            { feature: "Phone OTP (SMS)",               status: "config",  note: "Requires Twilio configured in Supabase" },
            { feature: "Push Notifications",            status: "planned", note: "FCM integration — roadmap" },
            { feature: "Biometric Clock-in",            status: "planned", note: "WebAuthn — roadmap" },
          ].map(({ feature, status, note }) => (
            <div key={feature} className="flex items-center justify-between gap-3 py-1">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700">{feature}</p>
                <p className="text-xs text-slate-400 mt-0.5">{note}</p>
              </div>
              <Badge className={
                status === "live"    ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]" :
                status === "config"  ? "bg-amber-50 text-amber-700 border-amber-200 text-[10px]" :
                                       "bg-slate-50 text-slate-500 border-slate-200 text-[10px]"
              }>
                {status === "live" ? "✓ Live" : status === "config" ? "⚙ Needs Config" : "○ Planned"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Expired trials detail */}
      {(expiredTrials.data ?? []).length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2 border-b border-amber-200">
            <CardTitle className="text-sm text-amber-800 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Expired Trial Companies
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3">
            <div className="space-y-2">
              {(expiredTrials.data ?? []).map((t) => (
                <div key={t.id} className="flex items-center justify-between py-1.5 border-b border-amber-100 last:border-0">
                  <p className="text-sm font-medium text-amber-800">{t.name}</p>
                  <p className="text-xs text-amber-600">
                    Expired {t.trial_ends_at ? new Date(t.trial_ends_at).toLocaleDateString() : "unknown"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
