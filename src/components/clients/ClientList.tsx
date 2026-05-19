"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Briefcase, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { ClientForm } from "./ClientForm";
import { toast } from "sonner";
import type { Client } from "@/types";

export function ClientList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin, isAccountant } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [deleteClient, setDeleteClient] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchClients = async () => {
    if (!tenantId) return;
    setLoading(true);
    let query = supabase.from("clients").select("*").eq("tenant_id", tenantId).eq("is_active", true).order("name");
    if (search) query = query.ilike("name", `%${search}%`);
    const { data } = await query;
    setClients((data || []) as Client[]);
    setLoading(false);
  };

  useEffect(() => { fetchClients(); }, [tenantId, search]);

  const handleEdit = (client: Client) => {
    setEditClient(client);
    setShowForm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteClient) return;
    setDeleting(true);
    const { error } = await supabase.from("clients").update({ is_active: false }).eq("id", deleteClient.id);
    setDeleting(false);
    if (error) { toast.error("Failed to delete client"); return; }
    toast.success("Client removed");
    setDeleteClient(null);
    fetchClients();
  };

  const canManage = isAdmin() || isAccountant();

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <Input
          placeholder="Search clients..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        {canManage && (
          <Button onClick={() => { setEditClient(null); setShowForm(true); }} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Client
          </Button>
        )}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Contact Person</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>NTN</TableHead>
              <TableHead>Credit Limit</TableHead>
              {canManage && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Briefcase className="h-8 w-8" />
                    <p className="text-sm font-medium">No clients yet</p>
                    <p className="text-xs">Add a client to link them to projects and invoices</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : clients.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-orange-600">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium text-sm">{c.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-600">{c.contact_person || "—"}</TableCell>
                <TableCell className="text-sm">
                  {c.phone ? (
                    <div className="flex items-center gap-1 text-slate-600">
                      <Phone className="h-3 w-3" />{c.phone}
                    </div>
                  ) : "—"}
                </TableCell>
                <TableCell className="text-sm">
                  {c.email ? (
                    <div className="flex items-center gap-1 text-slate-600">
                      <Mail className="h-3 w-3" />{c.email}
                    </div>
                  ) : "—"}
                </TableCell>
                <TableCell className="text-sm font-mono text-slate-500">{c.ntn || "—"}</TableCell>
                <TableCell className="text-sm font-medium">
                  {c.credit_limit > 0 ? (
                    <Badge variant="outline" className="font-mono">{formatCurrency(c.credit_limit)}</Badge>
                  ) : "—"}
                </TableCell>
                {canManage && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(c)} className="h-7 w-7 p-0">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteClient(c)} className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <ClientForm
          client={editClient}
          onClose={() => { setShowForm(false); setEditClient(null); }}
          onSuccess={() => { setShowForm(false); setEditClient(null); fetchClients(); }}
        />
      )}

      {deleteClient && (
        <Dialog open onOpenChange={() => setDeleteClient(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove Client</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-slate-600">
              Are you sure you want to remove <strong>{deleteClient.name}</strong>? This will not delete their associated projects.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteClient(null)}>Cancel</Button>
              <Button variant="destructive" loading={deleting} onClick={handleDeleteConfirm}>Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
