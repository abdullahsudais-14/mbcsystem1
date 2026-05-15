"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";

interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export function Ledger() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  useEffect(() => {
    if (!tenantId) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("payments")
        .select("id,payment_date,notes,type,amount,reference_no")
        .eq("tenant_id", tenantId)
        .order("payment_date", { ascending: true })
        .limit(50);

      if (!data) return;

      let runningBalance = 0;
      const ledger: LedgerEntry[] = data.map((p) => {
        const isIncome = p.type === "received";
        const debit = isIncome ? 0 : p.amount;
        const credit = isIncome ? p.amount : 0;
        runningBalance += credit - debit;
        return {
          id: p.id,
          date: p.payment_date,
          description: p.notes || p.reference_no || `Payment (${p.type})`,
          debit,
          credit,
          balance: runningBalance,
        };
      });
      setEntries(ledger.reverse());
    };
    fetch();
  }, [tenantId, supabase]);

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="text-right">Debit</TableHead>
            <TableHead className="text-right">Credit</TableHead>
            <TableHead className="text-right">Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No ledger entries</TableCell></TableRow>
          ) : entries.map((e) => (
            <TableRow key={e.id}>
              <TableCell className="text-sm">{formatDate(e.date)}</TableCell>
              <TableCell className="text-sm">{e.description}</TableCell>
              <TableCell className="text-right text-sm text-red-500">{e.debit > 0 ? formatCurrency(e.debit) : "—"}</TableCell>
              <TableCell className="text-right text-sm text-green-600">{e.credit > 0 ? formatCurrency(e.credit) : "—"}</TableCell>
              <TableCell className={`text-right text-sm font-medium ${e.balance >= 0 ? "text-green-600" : "text-red-500"}`}>
                {formatCurrency(Math.abs(e.balance))} {e.balance < 0 ? "(Dr)" : "(Cr)"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
