"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Tenant } from "@/types";

export function CompanySettings() {
  const supabase = useSupabase();
  const { profile } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  useEffect(() => {
    if (!profile?.tenant_id) return;
    supabase.from("tenants").select("*").eq("id", profile.tenant_id).single()
      .then(({ data }) => {
        if (data) {
          setTenant(data as Tenant);
          setForm({ name: data.name, email: data.email, phone: data.phone || "", address: data.address || "" });
        }
      });
  }, [profile, supabase]);

  const handleSave = async () => {
    if (!profile?.tenant_id) return;
    setLoading(true);
    const { error } = await supabase.from("tenants").update({ ...form, updated_at: new Date().toISOString() }).eq("id", profile.tenant_id);
    setLoading(false);
    if (error) toast.error("Failed: " + error.message);
    else toast.success("Settings saved!");
  };

  return (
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
        {tenant && (
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
            <p>Plan: <strong className="capitalize text-slate-700">{tenant.subscription_plan}</strong></p>
            <p className="mt-0.5">Status: <strong className="capitalize text-slate-700">{tenant.subscription_status}</strong></p>
            <p className="mt-0.5">Max Employees: <strong className="text-slate-700">{tenant.max_employees === -1 ? "Unlimited" : tenant.max_employees}</strong></p>
          </div>
        )}
        <Button onClick={handleSave} loading={loading}>Save Changes</Button>
      </CardContent>
    </Card>
  );
}
