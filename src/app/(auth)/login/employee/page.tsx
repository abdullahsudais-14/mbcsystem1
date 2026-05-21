"use client";
import { PortalLoginForm } from "@/components/auth/PortalLoginForm";
import { Users } from "lucide-react";

const config = {
  type: "employee" as const,
  title: "Field Employee Login",
  description: "Clock in/out, view attendance and salary",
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

export default function EmployeeLoginPage() {
  return <PortalLoginForm config={config} />;
}
