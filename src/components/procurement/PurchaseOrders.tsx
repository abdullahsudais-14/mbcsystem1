"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";
import { ProcurementImport } from "./ProcurementImport";
import type { PurchaseOrder } from "@/types";

interface PORecord extends PurchaseOrder {
  vendors: { name: string } | null;
  sites: { name: string } | null;
}

export function PurchaseOrders() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isAccountant } = useAuth();
  const [orders, setOrders] = useState<PORecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!tenantId) return;
    const { data } = await supabase
      .from("purchase_orders")
      .select("*,vendors(name),sites(name)")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(50);
    setOrders((data || []) as unknown as PORecord[]);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [tenantId]);

  const handleApprove = async (id: string) => {
    await supabase.from("purchase_orders").update({ status: "approved" }).eq("id", id);
    toast.success("PO approved");
    fetchOrders();
  };

  return (
    <div className="space-y-4">
      {(isAdmin() || isAccountant()) && (
        <div className="flex justify-end gap-2">
          <ProcurementImport onSuccess={fetchOrders} />
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Purchase Order
          </Button>
        </div>
      )}

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PO Number</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Site</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Status</TableHead>
              {(isAdmin() || isAccountant()) && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : orders.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-slate-500">No purchase orders</TableCell></TableRow>
            ) : orders.map((po) => (
              <TableRow key={po.id}>
                <TableCell className="font-mono text-sm">{po.po_number}</TableCell>
                <TableCell className="text-sm">{po.vendors?.name || "—"}</TableCell>
                <TableCell className="text-sm">{po.sites?.name || "—"}</TableCell>
                <TableCell className="text-sm">{formatDate(po.order_date)}</TableCell>
                <TableCell className="text-sm font-medium">{formatCurrency(po.total_amount)}</TableCell>
                <TableCell className="text-sm">{formatCurrency(po.paid_amount)}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(po.status)}`}>
                    {po.status.replace("_", " ")}
                  </span>
                </TableCell>
                {(isAdmin() || isAccountant()) && (
                  <TableCell>
                    {po.status === "pending_approval" && (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(po.id)} className="h-7 text-xs">Approve</Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
