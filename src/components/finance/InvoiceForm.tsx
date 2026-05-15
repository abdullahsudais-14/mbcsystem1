"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { invoiceSchema, type InvoiceInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { Client, Project } from "@/types";

interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
}

interface InvoiceFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function InvoiceForm({ onClose, onSuccess }: InvoiceFormProps) {
  const supabase = useSupabase();
  const { tenantId, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [lineItems, setLineItems] = useState<LineItem[]>([{ description: "", quantity: 1, unit_price: 0 }]);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<InvoiceInput>({
    resolver: zodResolver(invoiceSchema) as unknown as Resolver<InvoiceInput>,
    defaultValues: {
      type: "invoice",
      issue_date: new Date().toISOString().split("T")[0],
      tax_rate: 0,
      discount_amount: 0,
    },
  });

  const taxRate = watch("tax_rate") || 0;
  const discount = watch("discount_amount") || 0;

  useEffect(() => {
    if (!tenantId) return;
    Promise.all([
      supabase.from("clients").select("*").eq("tenant_id", tenantId).eq("is_active", true),
      supabase.from("projects").select("*").eq("tenant_id", tenantId).eq("status", "active"),
    ]).then(([c, p]) => {
      if (c.data) setClients(c.data as Client[]);
      if (p.data) setProjects(p.data as Project[]);
    });
  }, [tenantId, supabase]);

  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount - discount;

  const addLine = () => setLineItems(prev => [...prev, { description: "", quantity: 1, unit_price: 0 }]);
  const removeLine = (i: number) => setLineItems(prev => prev.filter((_, idx) => idx !== i));
  const updateLine = (i: number, field: keyof LineItem, value: string | number) => {
    setLineItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  };

  const onSubmit = async (data: InvoiceInput) => {
    if (!tenantId) return;
    setLoading(true);

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

    const { data: invoice, error } = await supabase.from("invoices").insert({
      ...data,
      tenant_id: tenantId,
      invoice_number: invoiceNumber,
      subtotal,
      tax_amount: taxAmount,
      total_amount: total,
      paid_amount: 0,
      balance: total,
      status: "draft",
      created_by: profile?.id,
    }).select().single();

    if (error) { toast.error("Failed: " + error.message); setLoading(false); return; }

    await supabase.from("invoice_items").insert(
      lineItems.filter(l => l.description.trim()).map(l => ({
        invoice_id: invoice.id,
        description: l.description,
        quantity: l.quantity,
        unit_price: l.unit_price,
        total_price: l.quantity * l.unit_price,
        tax_rate: taxRate,
      }))
    );

    setLoading(false);
    toast.success("Invoice created!");
    onSuccess();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>New Invoice</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Type *</Label>
              <Select onValueChange={(v) => setValue("type", v as InvoiceInput["type"])} defaultValue="invoice">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice">Invoice</SelectItem>
                  <SelectItem value="bill">Bill</SelectItem>
                  <SelectItem value="credit_note">Credit Note</SelectItem>
                  <SelectItem value="debit_note">Debit Note</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Client *</Label>
              <Select onValueChange={(v) => setValue("client_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                <SelectContent>
                  {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.client_id && <p className="text-xs text-red-500">{errors.client_id.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Issue Date *</Label>
              <Input {...register("issue_date")} type="date" />
            </div>
            <div className="space-y-1">
              <Label>Due Date</Label>
              <Input {...register("due_date")} type="date" />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Line Items</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addLine} className="h-7 text-xs gap-1">
                <Plus className="h-3 w-3" />
                Add Line
              </Button>
            </div>
            <div className="space-y-2">
              {lineItems.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateLine(i, "description", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateLine(i, "quantity", Number(e.target.value))}
                    className="w-20"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Unit Price"
                    value={item.unit_price}
                    onChange={(e) => updateLine(i, "unit_price", Number(e.target.value))}
                    className="w-28"
                  />
                  <span className="w-24 text-sm text-right font-medium">{formatCurrency(item.quantity * item.unit_price)}</span>
                  {lineItems.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(i)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3 max-w-xs ml-auto text-sm">
            <span className="text-slate-500">Subtotal:</span>
            <span className="text-right font-medium">{formatCurrency(subtotal)}</span>
            <span className="text-slate-500">Tax (%):</span>
            <Input {...register("tax_rate")} type="number" step="0.01" className="h-7 text-right" />
            <span className="text-slate-500">Discount:</span>
            <Input {...register("discount_amount")} type="number" step="0.01" className="h-7 text-right" />
            <span className="font-bold">Total:</span>
            <span className="text-right font-bold text-orange-500">{formatCurrency(total)}</span>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Create Invoice</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
