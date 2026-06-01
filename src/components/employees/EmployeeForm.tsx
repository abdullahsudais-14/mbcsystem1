"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { employeeSchema, type EmployeeInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";
import { Eye, EyeOff, Smartphone, CheckCircle2, XCircle, Info, Copy, Loader2 as SpinnerIcon } from "lucide-react";
import type { Employee, Department, Site } from "@/types";

interface EmployeeFormProps {
  employee?: Employee | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function EmployeeForm({ employee, onClose, onSuccess }: EmployeeFormProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { canAddEmployee, maxEmployees } = usePlan();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  // Portal access state
  const [portalAccess, setPortalAccess] = useState(false);
  const [portalPassword, setPortalPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [hasPortalAccount, setHasPortalAccount] = useState(false);
  const [grantingAccess, setGrantingAccess] = useState(false);
  const [showGrantForm, setShowGrantForm] = useState(false);
  const [grantPassword, setGrantPassword] = useState("");
  const [showGrantPw, setShowGrantPw] = useState(false);
  const [portalIsActive, setPortalIsActive] = useState(false);
  const [disablingAccess, setDisablingAccess] = useState(false);

  const loginUrl = typeof window !== "undefined"
    ? `${window.location.origin}/login/employee`
    : "/login/employee";

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<EmployeeInput>({
    resolver: zodResolver(employeeSchema) as unknown as Resolver<EmployeeInput>,
    defaultValues: employee ? {
      full_name: employee.full_name,
      employee_code: employee.employee_code,
      phone: employee.phone,
      email: employee.email || "",
      cnic: employee.cnic || "",
      designation: employee.designation || "",
      department_id: employee.department_id || "",
      site_id: employee.site_id || "",
      employment_type: employee.employment_type as "monthly" | "daily" | "hourly",
      basic_salary: employee.basic_salary,
      daily_wage: employee.daily_wage,
      joining_date: employee.joining_date,
      bank_name: employee.bank_name || "",
      bank_account: employee.bank_account || "",
      emergency_contact: employee.emergency_contact || "",
      emergency_phone: employee.emergency_phone || "",
      address: employee.address || "",
      status: employee.status as "active" | "inactive" | "terminated",
    } : {
      employment_type: "monthly",
      status: "active",
      basic_salary: 0,
      daily_wage: 0,
    },
  });

  const watchedDeptId = watch("department_id") ?? "";
  const watchedSiteId = watch("site_id") ?? "";

  useEffect(() => {
    if (!tenantId) return;
    const fetchData = async () => {
      const [deptRes, siteRes] = await Promise.all([
        supabase.from("departments").select("*").eq("tenant_id", tenantId),
        supabase.from("sites").select("*").eq("tenant_id", tenantId).eq("status", "active"),
      ]);
      if (deptRes.data) setDepartments(deptRes.data as Department[]);
      if (siteRes.data) setSites(siteRes.data as Site[]);

      // Check if editing employee already has a portal account
      if (employee?.profile_id) {
        setHasPortalAccount(true);
        const { data: profileData } = await supabase
          .from("profiles")
          .select("is_active")
          .eq("id", employee.profile_id)
          .single();
        setPortalIsActive(profileData?.is_active ?? false);
      }
    };
    fetchData();
  }, [tenantId, supabase, employee]);

  const onSubmit = async (data: EmployeeInput) => {
    if (!tenantId) return;

    if (!employee) {
      const { count } = await supabase
        .from("employees")
        .select("*", { count: "exact", head: true })
        .eq("tenant_id", tenantId);
      if (!canAddEmployee(count ?? 0)) {
        toast.error(
          t("plan.limitReached", { current: count ?? 0, max: maxEmployees }),
          { action: { label: t("plan.upgrade"), onClick: () => (window.location.href = "/settings?tab=billing") } }
        );
        return;
      }
    }

    setLoading(true);

    const payload = {
      ...data,
      tenant_id: tenantId,
      department_id: data.department_id || null,
      site_id: data.site_id || null,
      qr_code: employee?.qr_code || `EMP-${tenantId.slice(0, 8)}-${Date.now()}`,
    };

    const { data: saved, error } = employee
      ? await supabase.from("employees").update(payload).eq("id", employee.id).select().single()
      : await supabase.from("employees").insert(payload).select().single();

    if (error) {
      toast.error(t("employees.saveFailed", { message: error.message }));
      setLoading(false);
      return;
    }

    const savedEmployee = saved as Employee;

    // Create portal login account if requested (new employees only)
    if (!employee && portalAccess && portalPassword.length >= 6) {
      const { error: rpcError } = await supabase.rpc("create_portal_user", {
        p_phone: data.phone,
        p_password: portalPassword,
        p_full_name: data.full_name,
        p_email: data.email || undefined,
        p_role: "employee",
        p_tenant_id: tenantId,
        p_employee_id: savedEmployee.id,
      });

      if (rpcError) {
        toast.warning(t("employees.savedPortalFailed", { message: rpcError.message }));
      } else {
        toast.success(t("employees.portalSavedWithAccess"));
        setLoading(false);
        onSuccess();
        return;
      }
    }

    setLoading(false);
    toast.success(employee ? t("employees.updated") : t("employees.added"));
    onSuccess();
  };

  const grantPortalAccess = async () => {
    if (!tenantId || !employee || grantPassword.length < 6) return;
    setGrantingAccess(true);

    const { error: rpcError } = await supabase.rpc("create_portal_user", {
      p_phone: employee.phone,
      p_password: grantPassword,
      p_full_name: employee.full_name,
      p_email: employee.email || undefined,
      p_role: "employee",
      p_tenant_id: tenantId,
      p_employee_id: employee.id,
    });

    setGrantingAccess(false);

    if (rpcError) {
      toast.error(rpcError.message);
    } else {
      toast.success(t("employees.portalGranted"));
      setHasPortalAccount(true);
      setShowGrantForm(false);
      setGrantPassword("");
    }
  };

  const togglePortalAccess = async (enable: boolean) => {
    if (!employee?.profile_id) return;
    setDisablingAccess(true);
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: enable })
      .eq("id", employee.profile_id);
    setDisablingAccess(false);
    if (error) {
      toast.error(t("employees.portalAccessUpdateFailed"));
    } else {
      setPortalIsActive(enable);
      toast.success(enable ? t("employees.portalReEnabled") : t("employees.portalDisabledDetail"));
    }
  };

  const isEdit = !!employee;

  const hasBasicError = !!(errors.full_name || errors.employee_code || errors.phone);
  const hasEmploymentError = !!errors.joining_date;

  // Auto-switch to the tab with errors when validation runs
  useEffect(() => {
    if (hasBasicError) setActiveTab("basic");
    else if (hasEmploymentError) setActiveTab("employment");
  }, [hasBasicError, hasEmploymentError]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("employees.edit") : t("employees.addNew")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4 flex-wrap gap-1">
              <TabsTrigger value="basic" className={hasBasicError ? "text-red-500" : ""}>
                {t("employees.tabs.basic")} {hasBasicError && "⚠"}
              </TabsTrigger>
              <TabsTrigger value="employment" className={hasEmploymentError ? "text-red-500" : ""}>
                {t("employees.tabs.employment")} {hasEmploymentError && "⚠"}
              </TabsTrigger>
              <TabsTrigger value="bank">{t("employees.tabs.bank")}</TabsTrigger>
              {!isEdit && <TabsTrigger value="access">{t("employees.tabs.portal")}</TabsTrigger>}
            </TabsList>

            {/* ── Basic Info ──────────────────────────────────────── */}
            <TabsContent value="basic" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>{t("employees.fullName")} *</Label>
                  <Input {...register("full_name")} placeholder="John Smith" />
                  {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.employeeCode")} *</Label>
                  <Input {...register("employee_code")} placeholder="EMP001" />
                  {errors.employee_code && <p className="text-xs text-red-500">{errors.employee_code.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.phoneLoginHint")}</Label>
                  <Input {...register("phone")} placeholder="+253 77 12 34 56" />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.email")} ({t("common.optional")})</Label>
                  <Input {...register("email")} type="email" placeholder="employee@company.com" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.cnic")}</Label>
                  <Input {...register("cnic")} placeholder="35201-1234567-1" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.designation")}</Label>
                  <Input {...register("designation")} placeholder="Site Engineer" />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label>{t("employees.address")}</Label>
                  <Input {...register("address")} placeholder="Home address" />
                </div>
              </div>
            </TabsContent>

            {/* ── Employment ─────────────────────────────────────── */}
            <TabsContent value="employment" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>{t("employees.department")}</Label>
                  <Select value={watchedDeptId} onValueChange={(v) => setValue("department_id", v === "__none__" ? "" : v)}>
                    <SelectTrigger><SelectValue placeholder={t("employees.department")} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">{t("employees.noDepartment")}</SelectItem>
                      {departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.site")}</Label>
                  <Select value={watchedSiteId} onValueChange={(v) => setValue("site_id", v === "__none__" ? "" : v)}>
                    <SelectTrigger><SelectValue placeholder={t("employees.site")} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">{t("employees.noSite")}</SelectItem>
                      {sites.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.employmentType")} *</Label>
                  <Select onValueChange={(v) => setValue("employment_type", v as "monthly" | "daily" | "hourly")} defaultValue={employee?.employment_type || "monthly"}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">{t("employees.monthly")}</SelectItem>
                      <SelectItem value="daily">{t("employees.daily")}</SelectItem>
                      <SelectItem value="hourly">{t("employees.hourly")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.status")} *</Label>
                  <Select onValueChange={(v) => setValue("status", v as "active" | "inactive" | "terminated")} defaultValue={employee?.status || "active"}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("common.active")}</SelectItem>
                      <SelectItem value="inactive">{t("common.inactive")}</SelectItem>
                      <SelectItem value="terminated">{t("employees.terminated")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.basicSalaryMonthly")}</Label>
                  <Input {...register("basic_salary")} type="number" step="0.01" placeholder="0.00" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.dailyWage")}</Label>
                  <Input {...register("daily_wage")} type="number" step="0.01" placeholder="0.00" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.joiningDate")} *</Label>
                  <Input {...register("joining_date")} type="date" />
                  {errors.joining_date && <p className="text-xs text-red-500">{errors.joining_date.message}</p>}
                </div>
              </div>
            </TabsContent>

            {/* ── Bank & Emergency ────────────────────────────────── */}
            <TabsContent value="bank" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>{t("employees.bankName")}</Label>
                  <Input {...register("bank_name")} placeholder="National Bank" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.bankAccount")}</Label>
                  <Input {...register("bank_account")} placeholder="12345678901" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.emergencyContact")}</Label>
                  <Input {...register("emergency_contact")} placeholder="Contact person name" />
                </div>
                <div className="space-y-1">
                  <Label>{t("employees.emergencyPhone")}</Label>
                  <Input {...register("emergency_phone")} placeholder="+253 77 12 34 56" />
                </div>
              </div>
            </TabsContent>

            {/* ── Portal Access (new employees only) ──────────────── */}
            {!isEdit && (
              <TabsContent value="access" className="space-y-4">
                {/* Toggle */}
                <div className="flex items-start justify-between p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Smartphone className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{t("employees.enablePortal")}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t("employees.enablePortalDesc")}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={portalAccess}
                    onCheckedChange={setPortalAccess}
                    className="mt-1"
                  />
                </div>

                {/* Password field */}
                {portalAccess && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label>{t("employees.initialPassword")} *</Label>
                      <div className="relative">
                        <Input
                          type={showPw ? "text" : "password"}
                          placeholder={t("employees.minSixChars")}
                          value={portalPassword}
                          onChange={(e) => setPortalPassword(e.target.value)}
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {portalPassword.length > 0 && portalPassword.length < 6 && (
                        <p className="text-xs text-red-500">{t("employees.passwordMin6")}</p>
                      )}
                    </div>

                    {/* Info box */}
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-100">
                      <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-blue-700 space-y-1">
                        <p className="font-semibold">{t("employees.shareCredentials")}:</p>
                        <p>{t("employees.loginUrl")}: <span className="font-mono">{loginUrl}</span></p>
                        <p>{t("common.phone")}: <span className="font-medium">{t("employees.thePhoneAbove")}</span></p>
                        <p>{t("auth.password")}: <span className="font-medium">{t("employees.thePasswordHere")}</span></p>
                      </div>
                    </div>
                  </div>
                )}

                {/* No access note */}
                {!portalAccess && (
                  <p className="text-xs text-slate-400 text-center py-4">
                    {t("employees.noPortalNote")}
                  </p>
                )}
              </TabsContent>
            )}

            {/* Edit mode — portal access panel */}
            {isEdit && (
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                {hasPortalAccount ? (
                  <div className="space-y-3">
                    {/* Status row + toggle button */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        {portalIsActive ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            <span className="text-slate-600">{t("employees.portalEnabled")}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-slate-400" />
                            <span className="text-slate-500">{t("employees.portalDisabled")}</span>
                          </>
                        )}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        loading={disablingAccess}
                        onClick={() => togglePortalAccess(!portalIsActive)}
                        className={portalIsActive
                          ? "text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                          : "text-emerald-600 border-emerald-200 hover:bg-emerald-50"}
                      >
                        {portalIsActive ? t("employees.disableAccess") : t("employees.enableAccess")}
                      </Button>
                    </div>

                    {/* Login URL card — only shown when active */}
                    {portalIsActive && (
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 space-y-2">
                        <p className="text-xs font-semibold text-blue-700">{t("employees.shareLoginDetails")}:</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-blue-500 mb-0.5">{t("employees.loginUrl")}</p>
                            <p className="text-xs font-mono text-blue-800 truncate">{loginUrl}</p>
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-blue-500 hover:text-blue-700 flex-shrink-0"
                            onClick={() => {
                              navigator.clipboard.writeText(loginUrl);
                              toast.success(t("employees.loginUrlCopied"));
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <div className="text-xs text-blue-700 space-y-0.5 pt-1 border-t border-blue-100">
                          <p>{t("common.phone")}: <strong>{employee?.phone}</strong></p>
                          <p className="text-blue-500">{t("auth.password")}: {t("employees.thePasswordSet")}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : !showGrantForm ? (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50">
                    <div className="flex items-center gap-2.5">
                      <Smartphone className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-500">{t("employees.noPortalAccess")}</span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowGrantForm(true)}
                    >
                      {t("employees.grantPortalAccess")}
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-orange-200 bg-orange-50 space-y-3">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-orange-600" />
                      <p className="text-sm font-semibold text-orange-800">{t("employees.createLoginFor", { name: employee?.full_name })}</p>
                    </div>
                    <p className="text-xs text-orange-700">
                      {t("employees.loginPhone")} <strong>{employee?.phone}</strong>
                    </p>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("employees.setPassword")} *</Label>
                      <div className="relative">
                        <Input
                          type={showGrantPw ? "text" : "password"}
                          placeholder={t("employees.minSixChars")}
                          value={grantPassword}
                          onChange={(e) => setGrantPassword(e.target.value)}
                          className="pr-10 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowGrantPw(p => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showGrantPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {grantPassword.length > 0 && grantPassword.length < 6 && (
                        <p className="text-xs text-red-500">{t("employees.passwordMin6")}</p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => { setShowGrantForm(false); setGrantPassword(""); }}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        loading={grantingAccess}
                        disabled={grantPassword.length < 6}
                        onClick={grantPortalAccess}
                      >
                        {t("employees.grantPortalAccess")}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Tabs>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
            <Button
              type="submit"
              loading={loading}
              disabled={!isEdit && portalAccess && portalPassword.length < 6}
            >
              {isEdit ? t("employees.updateEmployee") : portalAccess ? t("employees.addEmployeeLogin") : t("employees.addEmployee")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
