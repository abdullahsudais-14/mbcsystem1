"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { ShieldCheck } from "lucide-react";

const config = {
  type: "superadmin" as const,
  title: "Management & Support",
  description: "Internal panel — monitor companies, usage & platform health",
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

export default function SuperAdminLoginPage() {
  return <PortalLoginForm config={config} />;
}
