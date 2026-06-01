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
import { useLanguage } from "@/hooks/useLanguage";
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

const ROLE_ICON_MAP = {
  admin: ShieldCheck,
  supervisor: Briefcase,
  accountant: Users,
} as const;

const ROLE_COLOR_MAP: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700",
  supervisor: "bg-blue-100 text-blue-700",
  accountant: "bg-emerald-100 text-emerald-700",
};

export function TeamSettings() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { t } = useLanguage();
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

  const getRoleLabel = (role: string) => {
    const map: Record<string, string> = {
      admin: "Admin",
      supervisor: "Supervisor",
      accountant: "Accountant",
    };
    return map[role] || role;
  };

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

    toast.success(t("team.memberAdded", { name: data.full_name, role: getRoleLabel(data.role) }));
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
      toast.error(t("team.updateFailed"));
    } else {
      toast.success(member.is_active ? t("team.deactivated") : t("team.activated"));
      setMembers(prev => prev.map(m => m.id === member.id ? { ...m, is_active: !m.is_active } : m));
    }
    setTogglingId(null);
  };

  const loginUrl = typeof window !== "undefined"
    ? `${window.location.origin}/login/admin`
    : "/login/admin";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-800">{t("team.teamMembers")}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("team.teamDesc")}
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAddDialog(true)}>
          <UserPlus className="h-4 w-4 mr-1.5" />
          {t("team.addMember")}
        </Button>
      </div>

      {/* Members list */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        {loadingMembers ? (
          <div className="p-6 text-center text-sm text-slate-400">{t("team.loading")}</div>
        ) : members.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-500">{t("team.noMembers")}</p>
            <p className="text-xs text-slate-400 mt-1">{t("team.noMembersDesc")}</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">{t("employees.fullName")}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">{t("common.phone")}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">{t("team.roleLabel")}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">{t("common.status")}</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map(m => {
                const color = ROLE_COLOR_MAP[m.role] || "bg-slate-100 text-slate-600";
                return (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-medium text-slate-800">{m.full_name}</td>
                    <td className="px-4 py-3 text-slate-500">{m.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>
                        {getRoleLabel(m.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={m.is_active ? "default" : "secondary"} className="text-xs">
                        {m.is_active ? t("common.active") : t("common.inactive")}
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
                            {m.is_active ? t("team.deactivate") : t("team.activate")}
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
            <DialogTitle>{t("team.addTitle")}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>{t("employees.fullName")} *</Label>
              <Input {...register("full_name")} placeholder="Ahmad Khan" />
              {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>{t("employees.phoneLoginHint")}</Label>
              <Input {...register("phone")} placeholder="+253 77 12 34 56" />
              {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>{t("employees.email")} ({t("common.optional")})</Label>
              <Input {...register("email")} type="email" placeholder="member@company.com" />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>{t("team.roleLabel")} *</Label>
              <Select value={watchedRole} onValueChange={(v) => setValue("role", v as AddMemberInput["role"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{t("team.roleAdmin")}</SelectItem>
                  <SelectItem value="supervisor">{t("team.roleSupervisor")}</SelectItem>
                  <SelectItem value="accountant">{t("team.roleAccountant")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{t("employees.initialPassword")} *</Label>
              <div className="relative">
                <Input
                  {...register("password")}
                  type={showPw ? "text" : "password"}
                  placeholder={t("employees.minSixChars")}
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
              <p className="font-semibold text-slate-700">{t("team.shareWithTeam")}</p>
              <p>{t("employees.loginUrl")}: <span className="font-mono text-slate-800">{loginUrl}</span></p>
              <p>{t("common.phone")}: <span className="font-medium">{t("employees.thePhoneAbove")}</span></p>
              <p>{t("auth.password")}: <span className="font-medium">{t("employees.thePasswordHere")}</span></p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowAddDialog(false); reset(); setShowPw(false); }}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" loading={submitting}>
                {t("team.createAccount")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
