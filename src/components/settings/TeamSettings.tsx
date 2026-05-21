"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { UserPlus, MoreVertical, Eye, EyeOff, ShieldCheck, Users, Briefcase } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const addMemberSchema = z.object({
  full_name: z.string().min(2, "Name is required"),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  role: z.enum(["admin", "supervisor", "accountant"]),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type AddMemberInput = z.infer<typeof addMemberSchema>;

interface TeamMember {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

const ROLE_CONFIG = {
  admin: { label: "Admin", icon: ShieldCheck, color: "bg-purple-100 text-purple-700" },
  supervisor: { label: "Supervisor", icon: Briefcase, color: "bg-blue-100 text-blue-700" },
  accountant: { label: "Accountant", icon: Users, color: "bg-emerald-100 text-emerald-700" },
} as const;

export function TeamSettings() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<AddMemberInput>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { role: "supervisor" },
  });

  const watchedRole = watch("role");

  const fetchMembers = async () => {
    if (!tenantId) return;
    setLoadingMembers(true);
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, email, role, is_active, created_at")
      .eq("tenant_id", tenantId)
      .in("role", ["admin", "supervisor", "accountant"])
      .order("created_at", { ascending: false });
    setMembers((data as TeamMember[]) ?? []);
    setLoadingMembers(false);
  };

  useEffect(() => {
    fetchMembers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  const onSubmit = async (data: AddMemberInput) => {
    if (!tenantId) return;
    setSubmitting(true);

    const { error: rpcError } = await supabase.rpc("create_portal_user", {
      p_phone: data.phone,
      p_password: data.password,
      p_full_name: data.full_name,
      p_email: data.email || undefined,
      p_role: data.role,
      p_tenant_id: tenantId,
    });

    if (rpcError) {
      toast.error(rpcError.message);
      setSubmitting(false);
      return;
    }

    toast.success(`${data.full_name} added as ${ROLE_CONFIG[data.role].label}`);
    setSubmitting(false);
    setShowAddDialog(false);
    reset();
    setShowPw(false);
    fetchMembers();
  };

  const toggleActive = async (member: TeamMember) => {
    setTogglingId(member.id);
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: !member.is_active })
      .eq("id", member.id);

    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success(member.is_active ? "Account deactivated" : "Account activated");
      setMembers(prev => prev.map(m => m.id === member.id ? { ...m, is_active: !m.is_active } : m));
    }
    setTogglingId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Team Members</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage admin, supervisor, and accountant accounts for your company.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAddDialog(true)}>
          <UserPlus className="h-4 w-4 mr-1.5" />
          Add Member
        </Button>
      </div>

      {/* Members list */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        {loadingMembers ? (
          <div className="p-6 text-center text-sm text-slate-400">Loading team members…</div>
        ) : members.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-500">No team members yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Add admins, supervisors, or accountants to give them dashboard access.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Name</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Phone</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Role</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map(m => {
                const roleCfg = ROLE_CONFIG[m.role as keyof typeof ROLE_CONFIG];
                return (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-medium text-slate-800">{m.full_name}</td>
                    <td className="px-4 py-3 text-slate-500">{m.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      {roleCfg ? (
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${roleCfg.color}`}>
                          {m.role}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">{m.role}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={m.is_active ? "default" : "secondary"} className="text-xs">
                        {m.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7" disabled={togglingId === m.id}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => toggleActive(m)}>
                            {m.is_active ? "Deactivate account" : "Activate account"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Member Dialog */}
      <Dialog open={showAddDialog} onOpenChange={(open) => { setShowAddDialog(open); if (!open) { reset(); setShowPw(false); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input {...register("full_name")} placeholder="Ahmad Khan" />
              {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Phone * (used for login)</Label>
              <Input {...register("phone")} placeholder="03001234567" />
              {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Email (optional)</Label>
              <Input {...register("email")} type="email" placeholder="member@company.com" />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Role *</Label>
              <Select value={watchedRole} onValueChange={(v) => setValue("role", v as AddMemberInput["role"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin — full dashboard access</SelectItem>
                  <SelectItem value="supervisor">Supervisor — attendance &amp; site management</SelectItem>
                  <SelectItem value="accountant">Accountant — payroll &amp; finance access</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Initial Password *</Label>
              <div className="relative">
                <Input
                  {...register("password")}
                  type={showPw ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-700">Share these credentials with the team member:</p>
              <p>Login URL: <span className="font-mono text-slate-800">yourapp.com/login/admin</span></p>
              <p>Phone: <span className="font-medium">the phone number entered above</span></p>
              <p>Password: <span className="font-medium">the initial password set here</span></p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowAddDialog(false); reset(); setShowPw(false); }}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
