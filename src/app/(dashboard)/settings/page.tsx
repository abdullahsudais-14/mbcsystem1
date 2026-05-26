"use client";

import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanySettings } from "@/components/settings/CompanySettings";
import { UserSettings } from "@/components/settings/UserSettings";
import { BillingSettings } from "@/components/settings/BillingSettings";
import { NotificationSettings } from "@/components/settings/NotificationSettings";
import { TeamSettings } from "@/components/settings/TeamSettings";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export default function SettingsPage() {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "profile";

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("settings.title")}</h1>
        <p className="text-sm text-slate-500">{t("settings.manageDesc")}</p>
      </div>

      <Tabs defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="profile">{t("settings.user")}</TabsTrigger>
          {isAdmin() && <TabsTrigger value="company">{t("settings.company")}</TabsTrigger>}
          {isAdmin() && <TabsTrigger value="team">{t("settings.team")}</TabsTrigger>}
          <TabsTrigger value="billing">{t("settings.billing")}</TabsTrigger>
          <TabsTrigger value="notifications">{t("settings.notifications")}</TabsTrigger>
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
