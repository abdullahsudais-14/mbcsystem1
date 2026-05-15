"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { vendorSchema, type VendorInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Vendor } from "@/types";

export function VendorManagement() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editVendor, setEditVendor] = useState<Vendor | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<VendorInput>({
    resolver: zodResolver(vendorSchema) as unknown as Resolver<VendorInput>,
    defaultValues: { credit_limit: 0, payment_terms: 30 },
  });

  const fetchVendors = async () => {
    if (!tenantId) return;
    setLoading(true);
    const { data } = await supabase
      .from("vendors")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("is_active", true)
      .ilike("name", search ? `%${search}%` : "%")
      .order("name");
    setVendors((data || []) as Vendor[]);
    setLoading(false);
  };

  useEffect(() => { fetchVendors(); }, [tenantId, search]);

  const openEdit = (vendor: Vendor) => {
    setEditVendor(vendor);
    reset({
      name: vendor.name,
      contact_person: vendor.contact_person || "",
      email: vendor.email || "",
      phone: vendor.phone,
      address: vendor.address || "",
      ntn: vendor.ntn || "",
      credit_limit: vendor.credit_limit,
      payment_terms: vendor.payment_terms,
    });
    setShowForm(true);
  };

  const onSubmit = async (data: VendorInput) => {
    if (!tenantId) return;
    const payload = { ...data, tenant_id: tenantId };
    const { error } = editVendor
      ? await supabase.from("vendors").update(payload).eq("id", editVendor.id)
      : await supabase.from("vendors").insert(payload);
    if (error) toast.error("Failed: " + error.message);
    else { toast.success("Vendor saved!"); setShowForm(false); reset(); fetchVendors(); }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <Input
          placeholder="Search vendors..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        {isAdmin() && (
          <Button onClick={() => { setEditVendor(null); reset(); setShowForm(true); }} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Vendor
          </Button>
        )}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Credit Limit</TableHead>
              <TableHead>Payment Terms</TableHead>
              {isAdmin() && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendors.map((v) => (
              <TableRow key={v.id}>
                <TableCell>
                  <p className="font-medium text-sm">{v.name}</p>
                  {v.email && <p className="text-xs text-slate-400">{v.email}</p>}
                </TableCell>
                <TableCell className="text-sm">{v.contact_person || "—"}</TableCell>
                <TableCell className="text-sm">{v.phone}</TableCell>
                <TableCell className="text-sm">${v.credit_limit.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">{v.payment_terms} days</Badge>
                </TableCell>
                {isAdmin() && (
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(v)}><Edit className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <Dialog open onOpenChange={() => setShowForm(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editVendor ? "Edit Vendor" : "Add Vendor"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1">
                  <Label>Vendor Name *</Label>
                  <Input {...register("name")} />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Contact Person</Label>
                  <Input {...register("contact_person")} />
                </div>
                <div className="space-y-1">
                  <Label>Phone *</Label>
                  <Input {...register("phone")} />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Email</Label>
                  <Input {...register("email")} type="email" />
                </div>
                <div className="space-y-1">
                  <Label>NTN</Label>
                  <Input {...register("ntn")} />
                </div>
                <div className="space-y-1">
                  <Label>Credit Limit</Label>
                  <Input {...register("credit_limit")} type="number" step="0.01" />
                </div>
                <div className="space-y-1">
                  <Label>Payment Terms (days)</Label>
                  <Input {...register("payment_terms")} type="number" />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label>Address</Label>
                  <Input {...register("address")} />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
