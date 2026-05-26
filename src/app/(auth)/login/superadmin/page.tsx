"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { useLanguage } from "@/hooks/useLanguage";
import { ShieldCheck } from "lucide-react";

export default function SuperAdminLoginPage() {
  const { t } = useLanguage();

  const config = {
    type: "superadmin" as const,
    title: t("auth.superAdminPortalTitle"),
    description: t("auth.superAdminPortalDesc"),
    icon: <ShieldCheck className="h-5 w-5 text-white" />,
    accent: {
      bg:     "bg-purple-600",
      light:  "bg-purple-50",
      border: "border-purple-200",
      text:   "text-purple-600",
      btn:    "bg-purple-600 hover:bg-purple-700 text-white",
    },
    defaultDest: "/superadmin/dashboard",
  };

  return <PortalLoginForm config={config} />;
}
