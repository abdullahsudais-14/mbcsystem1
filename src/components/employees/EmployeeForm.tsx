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
import { toast } from "sonner";
import { Eye, EyeOff, Smartphone, CheckCircle2, Info, XCircle, Copy, Link2, Send, QrCode, Loader2 as SpinnerIcon } from "lucide-react";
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
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  // Invitation link state
  const [inviteUrl, setInviteUrl]         = useState<string | null>(null);
  const [generatingInvite, setGenInvite]  = useState(false);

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
          `Employee limit reached (${maxEmployees}). Upgrade your plan to add more.`,
          { action: { label: "Upgrade", onClick: () => (window.location.href = "/settings?tab=billing") } }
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
      toast.error("Failed to save employee: " + error.message);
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
        toast.warning(`Employee saved but portal account failed: ${rpcError.message}`);
      } else {
        toast.success("Employee added with portal access enabled!");
        setLoading(false);
        onSuccess();
        return;
      }
    }

    setLoading(false);
    toast.success(employee ? "Employee updated!" : "Employee added!");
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
      toast.success("Portal access granted! Share the phone & password with the employee.");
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
      toast.error("Failed to update portal access");
    } else {
      setPortalIsActive(enable);
      toast.success(enable ? "Portal access re-enabled" : "Portal access disabled — employee can no longer log in");
    }
  };

  const generateInviteLink = async () => {
    if (!employee || !tenantId) return;
    setGenInvite(true);
    try {
      const res = await fetch("/api/invitations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id, tenantId }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || "Failed to generate link"); return; }
      setInviteUrl(json.inviteUrl);
      toast.success("Invitation link generated — valid for 7 days");
    } catch {
      toast.error("Network error generating invite link");
    } finally {
      setGenInvite(false);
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
          <DialogTitle>{isEdit ? "Edit Employee" : "Add New Employee"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4 flex-wrap gap-1">
              <TabsTrigger value="basic" className={hasBasicError ? "text-red-500" : ""}>
                Basic Info {hasBasicError && "⚠"}
              </TabsTrigger>
              <TabsTrigger value="employment" className={hasEmploymentError ? "text-red-500" : ""}>
                Employment {hasEmploymentError && "⚠"}
              </TabsTrigger>
              <TabsTrigger value="bank">Bank & Emergency</TabsTrigger>
              {!isEdit && <TabsTrigger value="access">Portal Access</TabsTrigger>}
              {isEdit && <TabsTrigger value="invite" className="gap-1.5"><Link2 className="h-3.5 w-3.5" />Invite Link</TabsTrigger>}
            </TabsList>

            {/* ── Basic Info ──────────────────────────────────────── */}
            <TabsContent value="basic" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Full Name *</Label>
                  <Input {...register("full_name")} placeholder="John Smith" />
                  {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Employee Code *</Label>
                  <Input {...register("employee_code")} placeholder="EMP001" />
                  {errors.employee_code && <p className="text-xs text-red-500">{errors.employee_code.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Phone * (used for login)</Label>
                  <Input {...register("phone")} placeholder="03001234567" />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Email (optional)</Label>
                  <Input {...register("email")} type="email" placeholder="employee@company.com" />
                </div>
                <div className="space-y-1">
                  <Label>CNIC / ID Number</Label>
                  <Input {...register("cnic")} placeholder="35201-1234567-1" />
                </div>
                <div className="space-y-1">
                  <Label>Designation</Label>
                  <Input {...register("designation")} placeholder="Site Engineer" />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label>Address</Label>
                  <Input {...register("address")} placeholder="Home address" />
                </div>
              </div>
            </TabsContent>

            {/* ── Employment ─────────────────────────────────────── */}
            <TabsContent value="employment" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Department</Label>
                  <Select value={watchedDeptId} onValueChange={(v) => setValue("department_id", v === "__none__" ? "" : v)}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— No department —</SelectItem>
                      {departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Site</Label>
                  <Select value={watchedSiteId} onValueChange={(v) => setValue("site_id", v === "__none__" ? "" : v)}>
                    <SelectTrigger><SelectValue placeholder="Select site" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— No site —</SelectItem>
                      {sites.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Employment Type *</Label>
                  <Select onValueChange={(v) => setValue("employment_type", v as "monthly" | "daily" | "hourly")} defaultValue={employee?.employment_type || "monthly"}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Status *</Label>
                  <Select onValueChange={(v) => setValue("status", v as "active" | "inactive" | "terminated")} defaultValue={employee?.status || "active"}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="terminated">Terminated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Basic Salary (Monthly)</Label>
                  <Input {...register("basic_salary")} type="number" step="0.01" placeholder="0.00" />
                </div>
                <div className="space-y-1">
                  <Label>Daily Wage</Label>
                  <Input {...register("daily_wage")} type="number" step="0.01" placeholder="0.00" />
                </div>
                <div className="space-y-1">
                  <Label>Joining Date *</Label>
                  <Input {...register("joining_date")} type="date" />
                  {errors.joining_date && <p className="text-xs text-red-500">{errors.joining_date.message}</p>}
                </div>
              </div>
            </TabsContent>

            {/* ── Bank & Emergency ────────────────────────────────── */}
            <TabsContent value="bank" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Bank Name</Label>
                  <Input {...register("bank_name")} placeholder="National Bank" />
                </div>
                <div className="space-y-1">
                  <Label>Bank Account Number</Label>
                  <Input {...register("bank_account")} placeholder="12345678901" />
                </div>
                <div className="space-y-1">
                  <Label>Emergency Contact</Label>
                  <Input {...register("emergency_contact")} placeholder="Contact person name" />
                </div>
                <div className="space-y-1">
                  <Label>Emergency Phone</Label>
                  <Input {...register("emergency_phone")} placeholder="+1234567890" />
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
                      <p className="text-sm font-semibold text-slate-800">Enable Employee Portal Access</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Creates a login account so the employee can clock in/out,
                        view attendance and salary on their phone.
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
                      <Label>Initial Password *</Label>
                      <div className="relative">
                        <Input
                          type={showPw ? "text" : "password"}
                          placeholder="Min. 6 characters"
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
                        <p className="text-xs text-red-500">Password must be at least 6 characters</p>
                      )}
                    </div>

                    {/* Info box */}
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-100">
                      <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-blue-700 space-y-1">
                        <p className="font-semibold">Share these credentials with the employee:</p>
                        <p>Login URL: <span className="font-mono">{loginUrl}</span></p>
                        <p>Phone: <span className="font-medium">the phone number entered above</span></p>
                        <p>Password: <span className="font-medium">the password set here</span></p>
                      </div>
                    </div>
                  </div>
                )}

                {/* No access note */}
                {!portalAccess && (
                  <p className="text-xs text-slate-400 text-center py-4">
                    You can enable portal access later by re-adding the employee,
                    or from their profile in the Employees list.
                  </p>
                )}
              </TabsContent>
            )}

            {/* ── Invite Link (edit mode only) ────────────────── */}
            {isEdit && (
              <TabsContent value="invite" className="space-y-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <QrCode className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Referral / Invite Link</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Generate a unique self-registration link for <strong>{employee?.full_name}</strong>.
                        The employee uses this link to create their own account with OTP verification.
                      </p>
                    </div>
                  </div>

                  {!inviteUrl ? (
                    <Button
                      type="button"
                      size="sm"
                      loading={generatingInvite}
                      disabled={generatingInvite}
                      onClick={generateInviteLink}
                      className="gap-2"
                    >
                      {generatingInvite ? (
                        <><SpinnerIcon className="h-3.5 w-3.5 animate-spin" />Generating…</>
                      ) : (
                        <><Link2 className="h-3.5 w-3.5" />Generate Invite Link</>
                      )}
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      {/* Link display */}
                      <div className="bg-white rounded-xl border border-blue-100 p-3 space-y-2">
                        <p className="text-[10px] text-blue-500 font-semibold uppercase tracking-wide">Invitation Link (valid 7 days)</p>
                        <p className="text-xs font-mono text-slate-700 break-all leading-relaxed">{inviteUrl}</p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs"
                          onClick={() => {
                            navigator.clipboard.writeText(inviteUrl);
                            toast.success("Invite link copied!");
                          }}
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy Link
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs"
                          onClick={() => {
                            const subject = encodeURIComponent("Your Employee Portal Invitation");
                            const body = encodeURIComponent(
                              `Hi ${employee?.full_name},\n\nYou have been invited to create your employee portal account.\n\nClick the link below to register:\n${inviteUrl}\n\nThis link expires in 7 days.\n\nRegards,\nYour Company Admin`
                            );
                            window.open(`mailto:${employee?.email || ""}?subject=${subject}&body=${body}`);
                          }}
                        >
                          <Send className="h-3.5 w-3.5" /> Send via Email
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="gap-1.5 text-xs text-slate-500"
                          onClick={() => { setInviteUrl(null); generateInviteLink(); }}
                        >
                          ↻ Regenerate
                        </Button>
                      </div>

                      {/* Info box */}
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-700">
                        <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="font-semibold">Employee self-registration flow:</p>
                          <p>1. Employee opens the link</p>
                          <p>2. Enters email or phone → receives OTP</p>
                          <p>3. Verifies OTP → sets their own password</p>
                          <p>4. Account is automatically linked to their record</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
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
                            <span className="text-slate-600">Portal access <strong>enabled</strong></span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-slate-400" />
                            <span className="text-slate-500">Portal access <strong>disabled</strong></span>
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
                        {portalIsActive ? "Disable Access" : "Re-enable Access"}
                      </Button>
                    </div>

                    {/* Login URL card — only shown when active */}
                    {portalIsActive && (
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 space-y-2">
                        <p className="text-xs font-semibold text-blue-700">Share login details with employee:</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-blue-500 mb-0.5">Login URL</p>
                            <p className="text-xs font-mono text-blue-800 truncate">{loginUrl}</p>
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-blue-500 hover:text-blue-700 flex-shrink-0"
                            onClick={() => {
                              navigator.clipboard.writeText(loginUrl);
                              toast.success("Login URL copied!");
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <div className="text-xs text-blue-700 space-y-0.5 pt-1 border-t border-blue-100">
                          <p>Phone: <strong>{employee?.phone}</strong></p>
                          <p className="text-blue-500">Password: the one set when access was granted</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : !showGrantForm ? (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50">
                    <div className="flex items-center gap-2.5">
                      <Smartphone className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-500">No portal access yet</span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowGrantForm(true)}
                    >
                      Grant Portal Access
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-orange-200 bg-orange-50 space-y-3">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-orange-600" />
                      <p className="text-sm font-semibold text-orange-800">Create login for {employee?.full_name}</p>
                    </div>
                    <p className="text-xs text-orange-700">
                      Login phone: <strong>{employee?.phone}</strong>
                    </p>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Set a Password *</Label>
                      <div className="relative">
                        <Input
                          type={showGrantPw ? "text" : "password"}
                          placeholder="Min. 6 characters"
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
                        <p className="text-xs text-red-500">Password must be at least 6 characters</p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => { setShowGrantForm(false); setGrantPassword(""); }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        loading={grantingAccess}
                        disabled={grantPassword.length < 6}
                        onClick={grantPortalAccess}
                      >
                        Create Login Account
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Tabs>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              type="submit"
              loading={loading}
              disabled={!isEdit && portalAccess && portalPassword.length < 6}
            >
              {isEdit ? "Update Employee" : portalAccess ? "Add Employee & Create Login" : "Add Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
