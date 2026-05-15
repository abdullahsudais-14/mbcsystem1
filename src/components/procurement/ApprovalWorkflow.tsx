"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface PendingItem {
  id: string;
  type: "po" | "material_request" | "expense";
  title: string;
  amount?: number;
  date: string;
  requestedBy?: string;
}

export function ApprovalWorkflow() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId || !isAdmin()) return;
    const fetch = async () => {
      const [poRes, mrRes] = await Promise.all([
        supabase.from("purchase_orders").select("id,po_number,total_amount,order_date").eq("tenant_id", tenantId).eq("status", "pending_approval"),
        supabase.from("material_requests").select("id,created_at,notes,profiles(full_name)").eq("tenant_id", tenantId).eq("status", "pending"),
      ]);

      const items: PendingItem[] = [
        ...(poRes.data || []).map((po) => ({
          id: po.id,
          type: "po" as const,
          title: `Purchase Order: ${po.po_number}`,
          amount: po.total_amount,
          date: po.order_date,
        })),
        ...((mrRes.data || []) as unknown as Array<{ id: string; created_at: string; notes: string | null; profiles: { full_name: string } | null }>).map((mr) => ({
          id: mr.id,
          type: "material_request" as const,
          title: `Material Request`,
          date: mr.created_at,
          requestedBy: mr.profiles?.full_name,
        })),
      ];
      setPendingItems(items);
      setLoading(false);
    };
    fetch();
  }, [tenantId, isAdmin, supabase]);

  const handleApprove = async (item: PendingItem) => {
    const table = (item.type === "po" ? "purchase_orders" : "material_requests") as "purchase_orders" | "material_requests";
    await supabase.from(table).update({ status: "approved" }).eq("id", item.id);
    toast.success("Approved!");
    setPendingItems(prev => prev.filter(i => i.id !== item.id));
  };

  const handleReject = async (item: PendingItem) => {
    const table = (item.type === "po" ? "purchase_orders" : "material_requests") as "purchase_orders" | "material_requests";
    await supabase.from(table).update({ status: "cancelled" }).eq("id", item.id);
    toast.success("Rejected");
    setPendingItems(prev => prev.filter(i => i.id !== item.id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-orange-500" />
          Pending Approvals ({pendingItems.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-400 text-center py-4">Loading...</p>
        ) : pendingItems.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No pending approvals</p>
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(item.date)}
                    {item.requestedBy && ` • by ${item.requestedBy}`}
                    {item.amount && ` • ${formatCurrency(item.amount)}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleReject(item)} className="h-7 text-xs text-red-600 border-red-200">
                    <XCircle className="h-3 w-3 mr-1" />
                    Reject
                  </Button>
                  <Button size="sm" onClick={() => handleApprove(item)} className="h-7 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
