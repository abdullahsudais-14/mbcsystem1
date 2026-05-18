"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { getInitials } from "@/lib/utils";
import { toast } from "sonner";

export function UserSettings() {
  const supabase = useSupabase();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: profile?.full_name || "", phone: profile?.phone || "" });
  const [passwordForm, setPasswordForm] = useState({ current: "", new: "", confirm: "" });

  const handleSaveProfile = async () => {
    if (!profile?.id) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update({ ...form, updated_at: new Date().toISOString() }).eq("id", profile.id);
    setLoading(false);
    if (error) toast.error("Failed: " + error.message);
    else toast.success("Profile updated!");
  };

  const handleChangePassword = async () => {
    if (passwordForm.new !== passwordForm.confirm) { toast.error("Passwords don't match"); return; }
    if (passwordForm.new.length < 8) { toast.error("Password too short"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.new });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Password changed!"); setPasswordForm({ current: "", new: "", confirm: "" }); }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-orange-500 text-white text-xl">
                {profile ? getInitials(profile.full_name) : "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{profile?.full_name}</p>
              <p className="text-sm text-slate-500 capitalize">{profile?.role?.replace("_", " ")}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input suppressHydrationWarning value={form.full_name} onChange={(e) => setForm(p => ({ ...p, full_name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input suppressHydrationWarning value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Email (read-only)</Label>
              <Input suppressHydrationWarning value={profile?.email || ""} disabled className="bg-slate-50" />
            </div>
          </div>
          <Button suppressHydrationWarning onClick={handleSaveProfile} loading={loading}>Save Profile</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Change Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>New Password</Label>
            <Input suppressHydrationWarning type="password" value={passwordForm.new} onChange={(e) => setPasswordForm(p => ({ ...p, new: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>Confirm New Password</Label>
            <Input suppressHydrationWarning type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} />
          </div>
          <Button suppressHydrationWarning onClick={handleChangePassword} loading={loading} variant="outline">Change Password</Button>
        </CardContent>
      </Card>
    </div>
  );
}
