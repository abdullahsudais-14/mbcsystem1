"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Users, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { PLANS } from "@/lib/stripe";
import { toast } from "sonner";
import type { Tenant, SubscriptionPlan } from "@/types";

const PLAN_BADGE: Record<SubscriptionPlan, { label: string; color: string }> = {
  trial: { label: "Free Trial", color: "bg-slate-100 text-slate-700" },
  starter: { label: "Starter", color: "bg-blue-100 text-blue-700" },
  professional: { label: "Professional", color: "bg-orange-100 text-orange-700" },
  enterprise: { label: "Enterprise", color: "bg-purple-100 text-purple-700" },
};

const NEXT_PLAN: Partial<Record<SubscriptionPlan, SubscriptionPlan>> = {
  trial: "starter",
  starter: "professional",
  professional: "enterprise",
};

export function CompanySettings() {
  const supabase = useSupabase();
  const { profile } = useAuth();
  const { tenant, plan, planInfo, maxEmployees, maxSites, daysLeftInTrial, isTrialExpired } = usePlan();
  const [saving, setSaving] = useState(false);
  const [empCount, setEmpCount] = useState(0);
  const [siteCount, setSiteCount] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  useEffect(() => {
    if (tenant) {
      setForm({ name: tenant.name, email: tenant.email, phone: tenant.phone || "", address: tenant.address || "" });
    }
  }, [tenant]);

  useEffect(() => {
    if (!profile?.tenant_id) return;
    Promise.all([
      supabase.from("employees").select("*", { count: "exact", head: true }).eq("tenant_id", profile.tenant_id),
      supabase.from("sites").select("*", { count: "exact", head: true }).eq("tenant_id", profile.tenant_id),
    ]).then(([emp, site]) => {
      setEmpCount(emp.count ?? 0);
      setSiteCount(site.count ?? 0);
    });
  }, [profile, supabase]);

  const handleSave = async () => {
    if (!profile?.tenant_id) return;
    setSaving(true);
    const { error } = await supabase
      .from("tenants")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", profile.tenant_id);
    setSaving(false);
    if (error) toast.error("Failed: " + error.message);
    else toast.success("Settings saved!");
  };

  const badge = PLAN_BADGE[plan];
  const nextPlan = NEXT_PLAN[plan];
  const nextPlanInfo = nextPlan ? PLANS[nextPlan] : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Company Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <Label>Company Name</Label>
              <Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Address</Label>
              <Textarea value={form.address} onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))} rows={3} />
            </div>
          </div>
          <Button onClick={handleSave} loading={saving}>Save Changes</Button>
        </CardContent>
      </Card>

      {/* Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Subscription Plan</CardTitle>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.color}`}>
              {badge.label}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status row */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Status</span>
            <span className={`font-medium capitalize ${
              tenant?.subscription_status === "active" ? "text-green-600" :
              tenant?.subscription_status === "past_due" ? "text-red-600" : "text-slate-600"
            }`}>
              {tenant?.subscription_status ?? "—"}
              {plan === "trial" && daysLeftInTrial !== null && !isTrialExpired && (
                <span className="ml-1 text-orange-600">({daysLeftInTrial}d left)</span>
              )}
              {isTrialExpired && <span className="ml-1 text-red-600">(Expired)</span>}
            </span>
          </div>

          {/* Usage meters */}
          <div className="space-y-3">
            <UsageMeter
              icon={<Users className="h-3.5 w-3.5" />}
              label="Employees"
              used={empCount}
              max={maxEmployees}
            />
            <UsageMeter
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Sites"
              used={siteCount}
              max={maxSites}
            />
          </div>

          {/* Plan features */}
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Your Plan Includes</p>
            <ul className="space-y-1">
              {planInfo.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Upgrade CTA */}
          {nextPlanInfo && (
            <div className="border border-orange-200 bg-orange-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-orange-800 mb-1">
                Unlock more with {nextPlanInfo.name}
              </p>
              <ul className="mb-3 space-y-1">
                {nextPlanInfo.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-orange-700">
                    <ArrowRight className="h-3 w-3 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-1"
                onClick={() => (window.location.href = "/settings?tab=billing")}
              >
                Upgrade to {nextPlanInfo.name} · ${nextPlanInfo.price_monthly}/mo
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          {plan === "enterprise" && (
            <p className="text-xs text-slate-500 text-center">
              You&apos;re on the Enterprise plan. Contact support for custom needs.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UsageMeter({ icon, label, used, max }: { icon: React.ReactNode; label: string; used: number; max: number }) {
  const pct = max === -1 ? 0 : Math.min(100, Math.round((used / max) * 100));
  const isNearLimit = max !== -1 && pct >= 80;
  const isAtLimit = max !== -1 && used >= max;

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="flex items-center gap-1 text-slate-500">
          {icon}
          {label}
        </span>
        <span className={`font-medium ${isAtLimit ? "text-red-600" : isNearLimit ? "text-orange-600" : "text-slate-700"}`}>
          {used} / {max === -1 ? "∞" : max}
        </span>
      </div>
      {max !== -1 && (
        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${isAtLimit ? "bg-red-500" : isNearLimit ? "bg-orange-500" : "bg-green-500"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
