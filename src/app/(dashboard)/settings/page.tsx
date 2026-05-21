"use client";

import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanySettings } from "@/components/settings/CompanySettings";
import { UserSettings } from "@/components/settings/UserSettings";
import { BillingSettings } from "@/components/settings/BillingSettings";
import { NotificationSettings } from "@/components/settings/NotificationSettings";
import { TeamSettings } from "@/components/settings/TeamSettings";
import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const { isAdmin } = useAuth();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "profile";

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Manage your account and company settings</p>
      </div>

      <Tabs defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          {isAdmin() && <TabsTrigger value="company">Company</TabsTrigger>}
          {isAdmin() && <TabsTrigger value="team">Team</TabsTrigger>}
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-4"><UserSettings /></TabsContent>
        {isAdmin() && <TabsContent value="company" className="mt-4"><CompanySettings /></TabsContent>}
        {isAdmin() && <TabsContent value="team" className="mt-4"><TeamSettings /></TabsContent>}
        <TabsContent value="billing" className="mt-4"><BillingSettings /></TabsContent>
        <TabsContent value="notifications" className="mt-4"><NotificationSettings /></TabsContent>
      </Tabs>
    </div>
  );
}
