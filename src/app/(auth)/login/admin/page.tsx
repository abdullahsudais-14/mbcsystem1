"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { useLanguage } from "@/hooks/useLanguage";
import { LayoutDashboard } from "lucide-react";

export default function AdminLoginPage() {
  const { t } = useLanguage();

  const config = {
    type: "admin" as const,
    title: t("auth.adminPortalTitle"),
    description: t("auth.adminPortalDesc"),
    icon: <LayoutDashboard className="h-5 w-5 text-white" />,
    accent: {
      bg:     "bg-slate-700",
      light:  "bg-slate-50",
      border: "border-slate-200",
      text:   "text-slate-700",
      btn:    "bg-slate-800 hover:bg-slate-900 text-white",
    },
    defaultDest: "/dashboard",
  };

  return <PortalLoginForm config={config} />;
}
