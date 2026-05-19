"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { LayoutDashboard } from "lucide-react";

const config = {
  type: "admin" as const,
  title: "Admin Portal Login",
  description: "Dashboard, payroll, projects, reports and more",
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

export default function AdminLoginPage() {
  return <PortalLoginForm config={config} />;
}
