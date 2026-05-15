"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/utils";

interface GRNRecord {
  id: string;
  grn_number: string;
  received_date: string;
  status: string;
  vendors: { name: string } | null;
  warehouses: { name: string } | null;
}

export function GRNForm() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [grns, setGrns] = useState<GRNRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("grns")
      .select("id,grn_number,received_date,status,vendors(name),warehouses(name)")
      .eq("tenant_id", tenantId)
      .order("received_date", { ascending: false })
      .limit(20)
      .then(({ data }) => { setGrns((data || []) as unknown as GRNRecord[]); setLoading(false); });
  }, [tenantId, supabase]);

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>GRN Number</TableHead>
            <TableHead>Vendor</TableHead>
            <TableHead>Warehouse</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
          ) : grns.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No GRN records</TableCell></TableRow>
          ) : grns.map((grn) => (
            <TableRow key={grn.id}>
              <TableCell className="font-mono text-sm">{grn.grn_number}</TableCell>
              <TableCell className="text-sm">{grn.vendors?.name || "—"}</TableCell>
              <TableCell className="text-sm">{grn.warehouses?.name || "—"}</TableCell>
              <TableCell className="text-sm">{formatDate(grn.received_date)}</TableCell>
              <TableCell>
                <Badge variant={grn.status === "posted" ? "success" : grn.status === "verified" ? "info" : "secondary"} className="capitalize text-xs">
                  {grn.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
