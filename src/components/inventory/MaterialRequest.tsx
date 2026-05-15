"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";

interface MRRecord {
  id: string;
  created_at: string;
  status: string;
  urgency: string;
  notes: string | null;
  sites: { name: string } | null;
  profiles: { full_name: string } | null;
}

export function MaterialRequest() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isSupervisor } = useAuth();
  const [requests, setRequests] = useState<MRRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    if (!tenantId) return;
    const { data } = await supabase
      .from("material_requests")
      .select("*,sites(name),profiles(full_name)")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(20);
    setRequests((data || []) as unknown as MRRecord[]);
    setLoading(false);
  };

  useEffect(() => { fetchRequests(); }, [tenantId]);

  const handleApprove = async (id: string) => {
    await supabase.from("material_requests").update({ status: "approved" }).eq("id", id);
    toast.success("Request approved");
    fetchRequests();
  };

  const urgencyColor: Record<string, string> = {
    low: "secondary",
    normal: "info",
    high: "warning",
    urgent: "destructive",
  };

  return (
    <div className="space-y-4">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Site</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Notes</TableHead>
              {(isAdmin() || isSupervisor()) && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : requests.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">No material requests</TableCell></TableRow>
            ) : requests.map((req) => (
              <TableRow key={req.id}>
                <TableCell className="text-sm">{formatDate(req.created_at)}</TableCell>
                <TableCell className="text-sm">{req.profiles?.full_name || "—"}</TableCell>
                <TableCell className="text-sm">{req.sites?.name || "—"}</TableCell>
                <TableCell>
                  <Badge variant={(urgencyColor[req.urgency] || "secondary") as "secondary" | "info" | "warning" | "destructive"} className="capitalize text-xs">
                    {req.urgency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(req.status)}`}>
                    {req.status}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-500 max-w-32 truncate">{req.notes || "—"}</TableCell>
                {(isAdmin() || isSupervisor()) && (
                  <TableCell>
                    {req.status === "pending" && (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(req.id)} className="h-7 text-xs">
                        Approve
                      </Button>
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
