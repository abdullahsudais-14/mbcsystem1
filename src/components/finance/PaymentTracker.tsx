"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";

interface PaymentRecord {
  id: string;
  type: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference_no: string | null;
  notes: string | null;
  invoices: { invoice_number: string } | null;
}

export function PaymentTracker() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("payments")
      .select("*,invoices(invoice_number)")
      .eq("tenant_id", tenantId)
      .order("payment_date", { ascending: false })
      .limit(30)
      .then(({ data }) => setPayments((data || []) as unknown as PaymentRecord[]));
  }, [tenantId, supabase]);

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Invoice/Ref</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Reference</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-500">No payments recorded</TableCell></TableRow>
          ) : payments.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="text-sm">{formatDate(p.payment_date)}</TableCell>
              <TableCell>
                <Badge variant={p.type === "received" ? "success" : "secondary"} className="capitalize text-xs">
                  {p.type}
                </Badge>
              </TableCell>
              <TableCell className="text-sm font-mono">{p.invoices?.invoice_number || "—"}</TableCell>
              <TableCell className={`font-medium text-sm ${p.type === "received" ? "text-green-600" : "text-red-500"}`}>
                {p.type === "received" ? "+" : "-"}{formatCurrency(p.amount)}
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize text-xs">{p.payment_method}</Badge>
              </TableCell>
              <TableCell className="text-sm text-slate-500">{p.reference_no || "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
