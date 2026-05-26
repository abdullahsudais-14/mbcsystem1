"use client";

import { useEffect, useState } from "react";
import {
  User, Phone, Mail, MapPin, CreditCard, Briefcase,
  Calendar, Edit3, Save, X, Lock, Eye, EyeOff, CheckCircle2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { getInitials, formatDate, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

interface EmployeeDetail {
  id: string;
  full_name: string;
  employee_code: string;
  designation: string | null;
  employment_type: string;
  phone: string | null;
  address: string | null;
  cnic: string | null;
  joining_date: string | null;
  basic_salary: number;
  bank_name: string | null;
  bank_account: string | null;
  status: string;
}

export function EmployeeProfile() {
  const supabase = useSupabase();
  const { profile, tenantId, user } = useAuth();
  const { t } = useLanguage();

  const [employee, setEmployee]   = useState<EmployeeDetail | null>(null);
  const [loading,  setLoading]    = useState(true);
  const [editing,  setEditing]    = useState(false);
  const [saving,   setSaving]     = useState(false);

  // Editable fields
  const [phone,   setPhone]   = useState("");
  const [address, setAddress] = useState("");

  // Password change
  const [showPwForm,   setShowPwForm]   = useState(false);
  const [newPw,        setNewPw]        = useState("");
  const [confirmPw,    setConfirmPw]    = useState("");
  const [showPws,      setShowPws]      = useState(false);
  const [pwLoading,    setPwLoading]    = useState(false);

  useEffect(() => {
    if (!profile?.employee_id || !tenantId) { setLoading(false); return; }
    const fetch = async () => {
      const { data } = await supabase
        .from("employees")
        .select("*")
        .eq("id", profile.employee_id!)
        .eq("tenant_id", tenantId)
        .single();
      if (data) {
        setEmployee(data as EmployeeDetail);
        setPhone(data.phone || "");
        setAddress(data.address || "");
      }
      setLoading(false);
    };
    fetch();
  }, [profile, tenantId, supabase]);

  const handleSave = async () => {
    if (!employee) return;
    setSaving(true);
    const { error } = await supabase
      .from("employees")
      .update({ phone, address })
      .eq("id", employee.id);
    setSaving(false);
    if (error) { toast.error(t("errors.saveFailed")); return; }
    setEmployee((e) => e ? { ...e, phone, address } : e);
    setEditing(false);
    toast.success(t("employee.profileUpdated"));
  };

  const handleChangePassword = async () => {
    if (!newPw || newPw.length < 6) { toast.error(t("employee.pwMinSix")); return; }
    if (newPw !== confirmPw) { toast.error(t("employee.pwDontMatch")); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setPwLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t("employee.pwChanged"));
    setNewPw(""); setConfirmPw("");
    setShowPwForm(false);
  };

  const InfoRow = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | null | undefined }) => (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="h-4 w-4 text-slate-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-slate-800 mt-0.5 break-words">{value || "—"}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <div className="h-32 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-32 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">

      {/* ── Profile hero ──────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 md:p-7 text-white text-center shadow-lg">
        <Avatar className="h-20 w-20 mx-auto border-4 border-white/40 shadow-lg">
          <AvatarImage src={profile?.avatar_url || ""} />
          <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
            {profile ? getInitials(profile.full_name) : "?"}
          </AvatarFallback>
        </Avatar>
        <p className="text-xl font-bold mt-3">{employee?.full_name || profile?.full_name}</p>
        <p className="text-sm opacity-80 mt-0.5">{employee?.designation || profile?.role?.replace("_", " ")}</p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <Badge className="bg-white/20 text-white border-0 text-xs font-mono">{employee?.employee_code}</Badge>
          <Badge className={`text-xs capitalize border-0 ${employee?.status === "active" ? "bg-emerald-400/80" : "bg-slate-400/80"} text-white`}>
            {employee?.status}
          </Badge>
        </div>
        <p className="text-xs opacity-60 mt-2">{user?.email}</p>
      </div>

      {/* ── Two-column grid on desktop ────────────────────────── */}
      <div className="md:grid md:grid-cols-2 md:gap-4 space-y-4 md:space-y-0">

      {/* ── Employment details ────────────────────────────────── */}
      <Card className="border-slate-100">
        <div className="px-4 py-3 border-b border-slate-100">
          <p className="text-sm font-semibold text-slate-800">{t("employee.employmentDetails")}</p>
        </div>
        <CardContent className="p-4">
          <InfoRow icon={Briefcase}  label={t("employee.employmentType")} value={employee?.employment_type?.replace("_", " ")} />
          <InfoRow icon={Calendar}   label={t("employee.joiningDate")}    value={employee?.joining_date ? formatDate(employee.joining_date) : null} />
          <InfoRow icon={CreditCard} label={t("payroll.basicSalary")}     value={employee?.basic_salary ? formatCurrency(employee.basic_salary) : null} />
          {employee?.bank_name && (
            <InfoRow icon={CreditCard} label={t("employee.bank")}         value={`${employee.bank_name} — ${employee.bank_account || ""}`} />
          )}
        </CardContent>
      </Card>

      {/* ── Personal / contact (editable) ────────────────────── */}
      <Card className="border-slate-100">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-800">{t("employee.personalInfo")}</p>
          {!editing ? (
            <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs text-orange-500 hover:text-orange-600" onClick={() => setEditing(true)}>
              <Edit3 className="h-3.5 w-3.5" /> {t("common.edit")}
            </Button>
          ) : (
            <div className="flex gap-1.5">
              <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-400" onClick={() => setEditing(false)}>
                <X className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" className="h-7 gap-1.5 text-xs bg-orange-500 hover:bg-orange-600" loading={saving} onClick={handleSave}>
                <Save className="h-3.5 w-3.5" /> {t("common.save")}
              </Button>
            </div>
          )}
        </div>
        <CardContent className="p-4 space-y-0">
          {/* CNIC (readonly) */}
          <InfoRow icon={CreditCard} label={t("employees.cnic")} value={employee?.cnic} />

          {/* Phone (editable) */}
          {editing ? (
            <div className="py-3 border-b border-slate-50">
              <Label className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{t("common.phone")}</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("common.phone")}
                className="mt-1.5 border-slate-200 text-sm h-9"
              />
            </div>
          ) : (
            <InfoRow icon={Phone} label={t("common.phone")} value={employee?.phone} />
          )}

          {/* Address (editable) */}
          {editing ? (
            <div className="py-3">
              <Label className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{t("common.address")}</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t("common.address")}
                className="mt-1.5 border-slate-200 text-sm h-9"
              />
            </div>
          ) : (
            <InfoRow icon={MapPin} label={t("common.address")} value={employee?.address} />
          )}
        </CardContent>
      </Card>

      </div>{/* end md:grid-cols-2 */}

      {/* ── Change password ───────────────────────────────────── */}
      <Card className="border-slate-100">
        <button
          onClick={() => setShowPwForm((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-400" />
            <p className="text-sm font-semibold text-slate-800">{t("employee.changePassword")}</p>
          </div>
          <Badge variant="outline" className="text-xs border-slate-200">{t("employee.security")}</Badge>
        </button>

        {showPwForm && (
          <CardContent className="p-4 pt-0 space-y-3 border-t border-slate-100">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">{t("settings.newPassword")}</Label>
              <div className="relative">
                <Input
                  type={showPws ? "text" : "password"}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder={t("employees.minSixChars")}
                  className="border-slate-200 text-sm h-9 pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPws((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPws ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">{t("auth.confirmPassword")}</Label>
              <Input
                type={showPws ? "text" : "password"}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder={t("employee.reenterPassword")}
                className="border-slate-200 text-sm h-9"
              />
            </div>

            {newPw && confirmPw && (
              <p className={`text-xs flex items-center gap-1 ${newPw === confirmPw ? "text-emerald-600" : "text-red-500"}`}>
                <CheckCircle2 className="h-3 w-3" />
                {newPw === confirmPw ? t("employee.passwordsMatch") : t("auth.passwordsDontMatch")}
              </p>
            )}

            <Button
              className="w-full h-10 gap-2 text-sm bg-slate-800 hover:bg-slate-900"
              loading={pwLoading}
              onClick={handleChangePassword}
            >
              <Lock className="h-4 w-4" /> {t("employee.updatePassword")}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Account info */}
      <Card className="border-slate-100">
        <CardContent className="p-4">
          <InfoRow icon={Mail} label={t("employee.emailLogin")} value={user?.email} />
          <InfoRow icon={User} label={t("employees.type")}      value={profile?.role?.replace("_", " ")} />
        </CardContent>
      </Card>
    </div>
  );
}
