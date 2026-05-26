"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { useLanguage } from "@/hooks/useLanguage";
import { Users } from "lucide-react";

export default function EmployeeLoginPage() {
  const { t } = useLanguage();

  const config = {
    type: "employee" as const,
    title: t("auth.employeePortalTitle"),
    description: t("auth.employeePortalDesc"),
    icon: <Users className="h-5 w-5 text-white" />,
    accent: {
      bg:     "bg-orange-500",
      light:  "bg-orange-50",
      border: "border-orange-200",
      text:   "text-orange-600",
      btn:    "bg-orange-500 hover:bg-orange-600 text-white",
    },
    defaultDest: "/employee",
  };

  return <PortalLoginForm config={config} />;
}
