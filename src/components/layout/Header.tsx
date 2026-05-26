"use client";

import { useState, useEffect } from "react";
import { Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useSupabase } from "@/hooks/useSupabase";
import { useLanguage } from "@/hooks/useLanguage";
import { getInitials, formatDateTime } from "@/lib/utils";
import { LiveClock } from "@/components/ui/LiveClock";
import type { Notification } from "@/types";

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const supabase = useSupabase();
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!profile?.id) return;

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (data) {
        setNotifications(data as Notification[]);
        setUnreadCount(data.filter((n) => !n.is_read).length);
      }
    };

    fetchNotifications();
  }, [profile?.id, supabase]);

  const markAsRead = async (notificationId: string) => {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllRead = async () => {
    if (!profile?.id) return;
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", profile.id)
      .eq("is_read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center px-4 gap-4 sticky top-0 z-40">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-slate-500 hover:text-slate-900"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1 max-w-sm hidden sm:block">
        <Input
          leftIcon={<Search className="h-4 w-4" />}
          placeholder={t("header.search")}
          className="h-8 bg-slate-50 border-slate-200"
        />
      </div>

      {/* Live company clock */}
      <div className="ml-auto hidden md:flex items-center gap-1 text-xs text-slate-500 font-medium">
        <LiveClock showTimezone className="text-slate-600" tzClassName="text-slate-400" />
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              {t("header.notifications")}
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-orange-500 font-normal hover:underline"
                >
                  {t("header.markAllRead")}
                </button>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-500">{t("header.noNotifications")}</div>
            ) : (
              notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={`flex flex-col items-start gap-1 p-3 cursor-pointer ${!notification.is_read ? "bg-orange-50" : ""}`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      notification.type === "error" ? "bg-red-500" :
                      notification.type === "warning" ? "bg-yellow-500" :
                      notification.type === "success" ? "bg-green-500" : "bg-blue-500"
                    }`} />
                    <span className="font-medium text-xs flex-1">{notification.title}</span>
                    {!notification.is_read && (
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 pl-4 line-clamp-2">{notification.message}</p>
                  <p className="text-xs text-slate-400 pl-4">{formatDateTime(notification.created_at)}</p>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Avatar className="h-8 w-8">
                <AvatarImage src={profile?.avatar_url || ""} />
                <AvatarFallback className="bg-orange-500 text-white text-xs">
                  {profile ? getInitials(profile.full_name) : "?"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div>
                <p className="font-medium">{profile?.full_name}</p>
                <p className="text-xs text-slate-500 capitalize">{profile?.role?.replace("_", " ")}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <a href="/settings">{t("header.profileSettings")}</a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href="/settings?tab=billing">{t("header.billing")}</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="text-red-600">
              {t("header.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
