"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";

interface LowStockItem {
  id: string;
  name: string;
  quantity: number;
  min_quantity: number;
  unit: string;
}

export function LowStockAlert() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [items, setItems] = useState<LowStockItem[]>([]);

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("materials")
      .select("id,name,quantity,min_quantity,unit")
      .eq("tenant_id", tenantId)
      .eq("is_active", true)
      .gt("min_quantity", 0)
      .order("quantity")
      .then(({ data }) => {
        const low = (data || []).filter((m) => m.quantity <= m.min_quantity) as LowStockItem[];
        setItems(low.slice(0, 20));
      });
  }, [tenantId, supabase]);

  if (items.length === 0) return null;

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-4 w-4" />
          Low Stock Alerts ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-1 border-b border-red-100 last:border-0">
              <span className="text-sm font-medium text-red-900">{item.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-600">
                  {item.quantity} {item.unit} left (min: {item.min_quantity})
                </span>
                <Badge variant="destructive" className="text-xs">
                  {item.quantity === 0 ? "Out of Stock" : "Low"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
