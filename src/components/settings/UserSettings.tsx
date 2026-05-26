"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { LOCALE_META } from "@/i18n/locales";
import { Globe } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { toast } from "sonner";

export function UserSettings() {
  const supabase = useSupabase();
  const { profile } = useAuth();
  const { t, locale } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: profile?.full_name || "", phone: profile?.phone || "" });
  const [passwordForm, setPasswordForm] = useState({ current: "", new: "", confirm: "" });

  const handleSaveProfile = async () => {
    if (!profile?.id) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update({ ...form, updated_at: new Date().toISOString() }).eq("id", profile.id);
    setLoading(false);
    if (error) toast.error(t("settings.saveError") + ": " + error.message);
    else toast.success(t("settings.saved"));
  };

  const handleChangePassword = async () => {
    if (passwordForm.new !== passwordForm.confirm) { toast.error(t("auth.passwordsDontMatch")); return; }
    if (passwordForm.new.length < 8) { toast.error(t("auth.passwordTooShort")); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.new });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success(t("auth.passwordChanged")); setPasswordForm({ current: "", new: "", confirm: "" }); }
  };

  const currentMeta = LOCALE_META[locale];

  return (
    <div className="space-y-4">

      {/* ── Interface Language ─────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4 text-orange-500" />
            {t("settings.interfaceLanguage")}
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            {t("settings.languageDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current language indicator */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-orange-50 border border-orange-200">
            <span className={`inline-flex items-center justify-center font-bold text-white rounded-md text-xs w-9 h-6 flex-shrink-0 ${currentMeta.badgeBg}`}>
              {currentMeta.badge}
            </span>
            <div>
              <p className="text-sm font-semibold text-orange-800">{currentMeta.nativeName}</p>
              {currentMeta.nativeName !== currentMeta.englishName && (
                <p className="text-xs text-orange-600">{currentMeta.englishName}</p>
              )}
            </div>
            {currentMeta.dir === "rtl" && (
              <span className="ml-auto text-[10px] font-bold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded">
                RTL
              </span>
            )}
          </div>

          {/* Language grid */}
          <LanguageSwitcher variant="full" />
        </CardContent>
      </Card>

      {/* ── Profile Information ────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">{t("settings.user")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-orange-500 text-white text-xl">
                {profile ? getInitials(profile.full_name) : "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{profile?.full_name}</p>
              <p className="text-sm text-slate-500 capitalize">{profile?.role?.replace("_", " ")}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>{t("settings.fullName")}</Label>
              <Input suppressHydrationWarning value={form.full_name} onChange={(e) => setForm(p => ({ ...p, full_name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>{t("common.phone")}</Label>
              <Input suppressHydrationWarning value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>{t("common.email")} ({t("settings.readOnly")})</Label>
              <Input suppressHydrationWarning value={profile?.email || ""} disabled className="bg-slate-50" />
            </div>
          </div>
          <Button suppressHydrationWarning onClick={handleSaveProfile} loading={loading}>
            {t("settings.updateProfile")}
          </Button>
        </CardContent>
      </Card>

      {/* ── Change Password ────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">{t("settings.newPassword")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>{t("settings.newPassword")}</Label>
            <Input suppressHydrationWarning type="password" value={passwordForm.new} onChange={(e) => setPasswordForm(p => ({ ...p, new: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>{t("auth.confirmPassword")}</Label>
            <Input suppressHydrationWarning type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} />
          </div>
          <Button suppressHydrationWarning onClick={handleChangePassword} loading={loading} variant="outline">
            {t("settings.changePassword")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
