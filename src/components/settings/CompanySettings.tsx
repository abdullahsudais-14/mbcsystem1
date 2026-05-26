"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Users, MapPin, Globe, Clock } from "lucide-react";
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
import { COUNTRY_PRESETS, TIMEZONE_GROUPS, DEFAULT_DT_CONFIG } from "@/lib/datetime";
import { useLanguage } from "@/hooks/useLanguage";
import type { Tenant, SubscriptionPlan } from "@/types";
import type { TenantDateTimeConfig } from "@/lib/datetime";

const PLAN_BADGE: Record<SubscriptionPlan, { label: string; color: string }> = {
  trial:        { label: "Free Trial",    color: "bg-slate-100 text-slate-700"  },
  starter:      { label: "Starter",       color: "bg-blue-100 text-blue-700"    },
  professional: { label: "Professional",  color: "bg-orange-100 text-orange-700"},
  enterprise:   { label: "Enterprise",    color: "bg-purple-100 text-purple-700"},
};

const NEXT_PLAN: Partial<Record<SubscriptionPlan, SubscriptionPlan>> = {
  trial:        "starter",
  starter:      "professional",
  professional: "enterprise",
};

const DATE_FORMAT_OPTIONS: { value: TenantDateTimeConfig["dateFormat"]; label: string }[] = [
  { value: "DD/MM/YYYY",   label: "DD/MM/YYYY  (e.g. 24/05/2026)" },
  { value: "MM/DD/YYYY",   label: "MM/DD/YYYY  (e.g. 05/24/2026)" },
  { value: "YYYY/MM/DD",   label: "YYYY/MM/DD  (e.g. 2026/05/24)" },
  { value: "MMM DD, YYYY", label: "MMM DD, YYYY  (e.g. May 24, 2026)" },
];

export function CompanySettings() {
  const supabase = useSupabase();
  const { profile } = useAuth();
  const { tenant, plan, planInfo, maxEmployees, maxSites, daysLeftInTrial, isTrialExpired } = usePlan();
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [empCount, setEmpCount] = useState(0);
  const [siteCount, setSiteCount] = useState(0);

  // ── Company info form ──────────────────────────────────────────
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  // ── Regional / timezone settings ──────────────────────────────
  const [dtConfig, setDtConfig] = useState<TenantDateTimeConfig>(DEFAULT_DT_CONFIG);
  const [savingRegional, setSavingRegional] = useState(false);

  useEffect(() => {
    if (tenant) {
      setForm({ name: tenant.name, email: tenant.email, phone: tenant.phone || "", address: tenant.address || "" });

      // Load persisted settings from tenants.settings JSON
      const s = tenant.settings as Record<string, unknown> | null;
      if (s) {
        setDtConfig({
          timezone:   (typeof s.timezone   === "string" ? s.timezone   : DEFAULT_DT_CONFIG.timezone),
          locale:     (typeof s.locale     === "string" ? s.locale     : DEFAULT_DT_CONFIG.locale),
          currency:   (typeof s.currency   === "string" ? s.currency   : DEFAULT_DT_CONFIG.currency),
          timeFormat: (s.timeFormat === "24h" ? "24h" : "12h"),
          dateFormat: (typeof s.dateFormat === "string"
            ? s.dateFormat as TenantDateTimeConfig["dateFormat"]
            : DEFAULT_DT_CONFIG.dateFormat),
        });
      }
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

  // Apply a country preset — fills timezone, locale, currency, formats
  const applyCountryPreset = (countryCode: string) => {
    const preset = COUNTRY_PRESETS.find((p) => p.country === countryCode);
    if (!preset) return;
    setDtConfig({
      timezone:   preset.timezone,
      locale:     preset.locale,
      currency:   preset.currency,
      timeFormat: preset.timeFormat,
      dateFormat: preset.dateFormat,
    });
  };

  // ── Save company info ──────────────────────────────────────────
  const handleSave = async () => {
    if (!profile?.tenant_id) return;
    setSaving(true);
    const { error } = await supabase
      .from("tenants")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", profile.tenant_id);
    setSaving(false);
    if (error) toast.error(t("settings.saveError") + ": " + error.message);
    else toast.success(t("settings.companySaved"));
  };

  // ── Save regional settings ─────────────────────────────────────
  const handleSaveRegional = async () => {
    if (!profile?.tenant_id) return;
    setSavingRegional(true);
    const { error } = await supabase
      .from("tenants")
      .update({
        settings: { ...((tenant?.settings as object) ?? {}), ...dtConfig },
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.tenant_id);
    setSavingRegional(false);
    if (error) toast.error(t("settings.saveError") + ": " + error.message);
    else toast.success(t("settings.regionalSaved"));
  };

  const badge       = PLAN_BADGE[plan];
  const nextPlan    = NEXT_PLAN[plan];
  const nextPlanInfo = nextPlan ? PLANS[nextPlan] : null;

  return (
    <div className="space-y-4">
      {/* ── Company Info ──────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">{t("settings.companyInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <Label>{t("settings.companyName")}</Label>
              <Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>{t("common.email")}</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>{t("common.phone")}</Label>
              <Input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>{t("common.address")}</Label>
              <Textarea value={form.address} onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))} rows={3} />
            </div>
          </div>
          <Button onClick={handleSave} loading={saving}>{t("settings.saveChanges")}</Button>
        </CardContent>
      </Card>

      {/* ── Regional & Timezone Settings ──────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4 text-blue-500" />
            {t("settings.regionalTimezone")}
          </CardTitle>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("settings.regionalDesc")}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">

          {/* Country quick-select */}
          <div className="space-y-1.5">
            <Label>{t("settings.quickSelectCountry")}</Label>
            <p className="text-[11px] text-slate-400">
              {t("settings.countryPresetDesc")}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-52 overflow-y-auto pr-1">
              {COUNTRY_PRESETS.map((preset) => {
                const active = dtConfig.timezone === preset.timezone && dtConfig.currency === preset.currency;
                return (
                  <button
                    key={preset.country}
                    onClick={() => applyCountryPreset(preset.country)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all text-left ${
                      active
                        ? "bg-blue-50 border-blue-300 text-blue-700"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-base leading-none">{preset.flag}</span>
                    <span className="truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Timezone picker */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {t("settings.timezone")}
              </Label>
              <select
                value={dtConfig.timezone}
                onChange={(e) => setDtConfig(p => ({ ...p, timezone: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {TIMEZONE_GROUPS.map(({ region, zones }) => (
                  <optgroup key={region} label={region}>
                    {zones.map((z) => (
                      <option key={z.value} value={z.value}>
                        {z.label} ({z.offset})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Currency */}
            <div className="space-y-1.5">
              <Label>{t("settings.currency")}</Label>
              <select
                value={dtConfig.currency}
                onChange={(e) => setDtConfig(p => ({ ...p, currency: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Array.from(new Set(COUNTRY_PRESETS.map((p) => p.currency))).sort().map((cur) => {
                  const preset = COUNTRY_PRESETS.find((p) => p.currency === cur);
                  return (
                    <option key={cur} value={cur}>
                      {preset?.flag} {cur} — {preset?.name ?? ""}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Time format */}
            <div className="space-y-1.5">
              <Label>{t("settings.timeFormat")}</Label>
              <div className="flex gap-2">
                {(["12h", "24h"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setDtConfig(p => ({ ...p, timeFormat: fmt }))}
                    className={`flex-1 py-2 rounded-md border text-sm font-medium transition-all ${
                      dtConfig.timeFormat === fmt
                        ? "bg-blue-500 border-blue-500 text-white"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {fmt === "12h" ? t("settings.timeFormat12h") : t("settings.timeFormat24h")}
                  </button>
                ))}
              </div>
            </div>

            {/* Date format */}
            <div className="space-y-1.5">
              <Label>{t("settings.dateFormat")}</Label>
              <select
                value={dtConfig.dateFormat}
                onChange={(e) => setDtConfig(p => ({ ...p, dateFormat: e.target.value as TenantDateTimeConfig["dateFormat"] }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DATE_FORMAT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-slate-50 rounded-lg px-4 py-3 text-xs text-slate-500 space-y-1 border border-slate-100">
            <p className="font-semibold text-slate-600 mb-1.5">{t("settings.previewSettings")}</p>
            <p>
              {t("settings.previewDate")}{" "}
              <span className="font-mono text-slate-800">
                {new Intl.DateTimeFormat(dtConfig.locale, {
                  timeZone: dtConfig.timezone,
                  ...(dtConfig.dateFormat === "DD/MM/YYYY" ? { day: "2-digit", month: "2-digit", year: "numeric" } :
                      dtConfig.dateFormat === "MM/DD/YYYY" ? { month: "2-digit", day: "2-digit", year: "numeric" } :
                      dtConfig.dateFormat === "YYYY/MM/DD" ? { year: "numeric", month: "2-digit", day: "2-digit" } :
                      { month: "short", day: "numeric", year: "numeric" }),
                }).format(new Date())}
              </span>
            </p>
            <p>
              {t("settings.previewTime")}{" "}
              <span className="font-mono text-slate-800">
                {new Intl.DateTimeFormat(dtConfig.locale, {
                  timeZone: dtConfig.timezone,
                  hour: "2-digit", minute: "2-digit", second: "2-digit",
                  hour12: dtConfig.timeFormat === "12h",
                }).format(new Date())}
              </span>
            </p>
            <p>
              {t("settings.previewCurrency")}{" "}
              <span className="font-mono text-slate-800">
                {new Intl.NumberFormat(dtConfig.locale, {
                  style: "currency", currency: dtConfig.currency, minimumFractionDigits: 0,
                }).format(1234.5)}
              </span>
            </p>
          </div>

          <Button onClick={handleSaveRegional} loading={savingRegional} className="w-full sm:w-auto">
            {t("settings.saveRegional")}
          </Button>
        </CardContent>
      </Card>

      {/* ── Plan Card ─────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">{t("settings.subscriptionPlan")}</CardTitle>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.color}`}>
              {badge.label}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status row */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t("common.status")}</span>
            <span className={`font-medium capitalize ${
              tenant?.subscription_status === "active"   ? "text-green-600" :
              tenant?.subscription_status === "past_due" ? "text-red-600"   : "text-slate-600"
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
            <UsageMeter icon={<Users className="h-3.5 w-3.5" />} label={t("employees.title")} used={empCount} max={maxEmployees} />
            <UsageMeter icon={<MapPin className="h-3.5 w-3.5" />} label={t("sites.title")}     used={siteCount} max={maxSites}     />
          </div>

          {/* Plan features */}
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{t("settings.yourPlanIncludes")}</p>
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
                {t("settings.unlockMoreWith", { plan: nextPlanInfo.name })}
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
                {t("settings.upgradeTo", { plan: nextPlanInfo.name, price: nextPlanInfo.price_monthly })}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          {plan === "enterprise" && (
            <p className="text-xs text-slate-500 text-center">
              {t("settings.enterpriseNote")}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UsageMeter({ icon, label, used, max }: { icon: React.ReactNode; label: string; used: number; max: number }) {
  const pct       = max === -1 ? 0 : Math.min(100, Math.round((used / max) * 100));
  const isNearLimit = max !== -1 && pct >= 80;
  const isAtLimit   = max !== -1 && used >= max;

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="flex items-center gap-1 text-slate-500">{icon}{label}</span>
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
