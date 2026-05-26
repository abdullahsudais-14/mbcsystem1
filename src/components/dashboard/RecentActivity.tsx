"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";

interface ActivityItem {
  id: string;
  action: string;
  resource_type: string | null;
  created_at: string;
  user_id: string | null;
}

export function RecentActivity() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { t } = useLanguage();
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    if (!tenantId) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("activity_logs")
        .select("id,action,resource_type,created_at,user_id")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false })
        .limit(8);
      if (data) setActivities(data);
    };
    fetch();
  }, [supabase, tenantId]);

  const getActionColor = (action: string) => {
    if (action.includes("create")) return "success";
    if (action.includes("update")) return "info";
    if (action.includes("delete")) return "destructive";
    return "secondary";
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">{t("dashboard.recentActivity")}</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">{t("dashboard.noRecentActivity")}</p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <Badge variant={getActionColor(activity.action) as "success" | "info" | "destructive" | "secondary"} className="text-xs flex-shrink-0 mt-0.5 capitalize">
                  {activity.resource_type || "system"}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{activity.action}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(activity.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
