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
import { employeeSchema, type EmployeeInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { toast } from "sonner";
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
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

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
      employment_type: employee.employment_type,
      basic_salary: employee.basic_salary,
      daily_wage: employee.daily_wage,
      joining_date: employee.joining_date,
      bank_name: employee.bank_name || "",
      bank_account: employee.bank_account || "",
      emergency_contact: employee.emergency_contact || "",
      emergency_phone: employee.emergency_phone || "",
      address: employee.address || "",
      status: employee.status,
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
    };
    fetchData();
  }, [tenantId, supabase]);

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
          {
            action: {
              label: "Upgrade",
              onClick: () => (window.location.href = "/settings?tab=billing"),
            },
          }
        );
        return;
      }
    }

    setLoading(true);

    const payload = {
      ...data,
      tenant_id: tenantId,
      // Convert empty strings to null for UUID fields to avoid Postgres error
      department_id: data.department_id || null,
      site_id: data.site_id || null,
      qr_code: employee?.qr_code || `EMP-${tenantId.slice(0, 8)}-${Date.now()}`,
    };

    const { error } = employee
      ? await supabase.from("employees").update(payload).eq("id", employee.id)
      : await supabase.from("employees").insert(payload);

    setLoading(false);
    if (error) {
      toast.error("Failed to save employee: " + error.message);
    } else {
      toast.success(employee ? "Employee updated!" : "Employee added!");
      onSuccess();
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{employee ? "Edit Employee" : "Add New Employee"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs defaultValue="basic">
            <TabsList className="mb-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="employment">Employment</TabsTrigger>
              <TabsTrigger value="bank">Bank & Emergency</TabsTrigger>
            </TabsList>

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
                  <Label>Phone *</Label>
                  <Input {...register("phone")} placeholder="+1234567890" />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Email</Label>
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

            <TabsContent value="employment" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Department</Label>
                  {/* Use controlled `value` so the Select updates when departments load asynchronously */}
                  <Select
                    value={watchedDeptId}
                    onValueChange={(v) => setValue("department_id", v === "__none__" ? "" : v)}
                  >
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— No department —</SelectItem>
                      {departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Site</Label>
                  <Select
                    value={watchedSiteId}
                    onValueChange={(v) => setValue("site_id", v === "__none__" ? "" : v)}
                  >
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
          </Tabs>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>
              {employee ? "Update Employee" : "Add Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
