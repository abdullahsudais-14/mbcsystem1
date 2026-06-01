"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Client } from "@/types";

const clientSchema = z.object({
  name: z.string().min(1, "Client name is required"),
  contact_person: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  ntn: z.string().optional(),
  credit_limit: z.coerce.number().min(0).default(0),
});

type ClientInput = z.infer<typeof clientSchema>;

interface ClientFormProps {
  client?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ClientForm({ client, onClose, onSuccess }: ClientFormProps) {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ClientInput>({
    resolver: zodResolver(clientSchema) as unknown as Resolver<ClientInput>,
    defaultValues: client ? {
      name: client.name,
      contact_person: client.contact_person || "",
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
      ntn: client.ntn || "",
      credit_limit: client.credit_limit,
    } : {
      credit_limit: 0,
    },
  });

  const onSubmit = async (data: ClientInput) => {
    if (!tenantId) return;
    setLoading(true);

    const payload = {
      ...data,
      tenant_id: tenantId,
      email: data.email || null,
      contact_person: data.contact_person || null,
      phone: data.phone || null,
      address: data.address || null,
      ntn: data.ntn || null,
    };

    const { error } = client
      ? await supabase.from("clients").update(payload).eq("id", client.id)
      : await supabase.from("clients").insert(payload);

    setLoading(false);
    if (error) toast.error("Failed to save client: " + error.message);
    else { toast.success(client ? "Client updated!" : "Client added!"); onSuccess(); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{client ? "Edit Client" : "Add New Client"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <Label>Client / Company Name *</Label>
              <Input {...register("name")} placeholder="ABC Construction Ltd." />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Contact Person</Label>
              <Input {...register("contact_person")} placeholder="John Smith" />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input {...register("phone")} placeholder="+253 77 12 34 56" />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input {...register("email")} type="email" placeholder="client@company.com" />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>NTN / Tax Number</Label>
              <Input {...register("ntn")} placeholder="1234567-8" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Address</Label>
              <Input {...register("address")} placeholder="Office address" />
            </div>
            <div className="space-y-1">
              <Label>Credit Limit</Label>
              <Input {...register("credit_limit")} type="number" step="0.01" placeholder="0" />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>
              {client ? "Update Client" : "Add Client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
