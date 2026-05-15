"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { InvoiceForm } from "./InvoiceForm";
import type { Invoice } from "@/types";

interface InvoiceRecord extends Invoice {
  clients: { name: string } | null;
  projects: { name: string } | null;
}

export function InvoiceList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isAccountant } = useAuth();
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const fetchInvoices = async () => {
    if (!tenantId) return;
    setLoading(true);
    let query = supabase
      .from("invoices")
      .select("*,clients(name),projects(name)")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (statusFilter !== "all") query = query.eq("status", statusFilter as "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled");

    const { data } = await query;
    setInvoices((data || []) as unknown as InvoiceRecord[]);
    setLoading(false);
  };

  useEffect(() => { fetchInvoices(); }, [tenantId, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <Input
          placeholder="Search invoices..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
          {(isAdmin() || isAccountant()) && (
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
          )}
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : invoices.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-slate-500">No invoices found</TableCell></TableRow>
            ) : invoices
                .filter(inv => !search || inv.invoice_number.toLowerCase().includes(search.toLowerCase()) || (inv.clients?.name || "").toLowerCase().includes(search.toLowerCase()))
                .map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-mono text-sm">{inv.invoice_number}</TableCell>
                <TableCell className="text-sm">{inv.clients?.name || "—"}</TableCell>
                <TableCell className="text-sm">{inv.projects?.name || "—"}</TableCell>
                <TableCell className="text-sm">{formatDate(inv.issue_date)}</TableCell>
                <TableCell className="text-sm">{formatDate(inv.due_date)}</TableCell>
                <TableCell className="font-medium text-sm">{formatCurrency(inv.total_amount)}</TableCell>
                <TableCell className={`text-sm font-medium ${inv.balance > 0 ? "text-red-600" : "text-green-600"}`}>
                  {formatCurrency(inv.balance)}
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(inv.status)}`}>
                    {inv.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <InvoiceForm onClose={() => setShowForm(false)} onSuccess={() => { setShowForm(false); fetchInvoices(); }} />
      )}
    </div>
  );
}
