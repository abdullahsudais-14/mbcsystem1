"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Clock, DollarSign, Package, ShoppingCart,
  FileText, FolderOpen, MapPin, Warehouse, BarChart3, Settings,
  LogOut, HardHat, Building2, ChevronDown, ChevronRight, Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";
import { useState } from "react";
import type { UserRole } from "@/types";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  roles?: UserRole[];
  badge?: string;
}

const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { title: "Employees", href: "/employees", icon: <Users className="h-4 w-4" />, roles: ["super_admin", "admin", "supervisor"] },
  { title: "Attendance", href: "/attendance", icon: <Clock className="h-4 w-4" /> },
  { title: "Payroll", href: "/payroll", icon: <DollarSign className="h-4 w-4" />, roles: ["super_admin", "admin", "accountant"] },
  { title: "Inventory", href: "/inventory", icon: <Package className="h-4 w-4" />, roles: ["super_admin", "admin", "supervisor"] },
  { title: "Procurement", href: "/procurement", icon: <ShoppingCart className="h-4 w-4" />, roles: ["super_admin", "admin", "accountant"] },
  { title: "Finance", href: "/finance", icon: <FileText className="h-4 w-4" />, roles: ["super_admin", "admin", "accountant"] },
  { title: "Projects", href: "/projects", icon: <FolderOpen className="h-4 w-4" /> },
  { title: "Sites", href: "/sites", icon: <MapPin className="h-4 w-4" />, roles: ["super_admin", "admin"] },
  { title: "Warehouses", href: "/warehouses", icon: <Warehouse className="h-4 w-4" />, roles: ["super_admin", "admin"] },
  { title: "Reports", href: "/reports", icon: <BarChart3 className="h-4 w-4" />, roles: ["super_admin", "admin", "accountant"] },
  { title: "Settings", href: "/settings", icon: <Settings className="h-4 w-4" /> },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { profile, signOut, hasRole } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const filteredNav = navItems.filter(item => {
    if (!item.roles) return true;
    return item.roles.some(role => hasRole(role));
  });

  return (
    <aside
      className={cn(
        "flex flex-col bg-slate-900 text-white transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
        <div className="flex-shrink-0 w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
          <HardHat className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm">BuildCore Pro</p>
            <p className="text-xs text-slate-400 truncate max-w-[140px]">
              {profile?.tenant_id ? "Construction ERP" : "Loading..."}
            </p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-slate-400 hover:text-white"
        >
          <ChevronRight className={cn("h-4 w-4 transition-transform", !collapsed && "rotate-180")} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                    isActive
                      ? "bg-orange-500 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white",
                    collapsed && "justify-center px-2"
                  )}
                  title={collapsed ? item.title : undefined}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <>
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="default" className="ml-auto text-xs py-0">
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </Link>
              </li>
            );
          })}

          {hasRole("super_admin") && (
            <li>
              <Link
                href="/superadmin/dashboard"
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                  pathname.startsWith("/superadmin")
                    ? "bg-purple-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                  collapsed && "justify-center px-2"
                )}
                title={collapsed ? "Super Admin" : undefined}
              >
                <Building2 className="h-4 w-4 flex-shrink-0" />
                {!collapsed && <span>Super Admin</span>}
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="border-t border-slate-700 p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarImage src={profile?.avatar_url || ""} />
            <AvatarFallback className="bg-orange-500 text-white text-xs">
              {profile ? getInitials(profile.full_name) : "?"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{profile?.full_name}</p>
              <p className="text-xs text-slate-400 capitalize">{profile?.role?.replace("_", " ")}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={signOut}
              className="text-slate-400 hover:text-red-400 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
