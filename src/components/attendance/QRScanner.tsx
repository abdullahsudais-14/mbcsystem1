"use client";

import { useState } from "react";
import { QrCode, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useAttendance } from "@/hooks/useAttendance";
import { toast } from "sonner";

export function QRScanner() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { clockIn } = useAttendance();
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  const handleScan = async () => {
    if (!qrCode.trim() || !tenantId) return;
    setLoading(true);

    const { data: employee, error } = await supabase
      .from("employees")
      .select("id,full_name")
      .eq("tenant_id", tenantId)
      .eq("qr_code", qrCode.trim())
      .single();

    if (error || !employee) {
      toast.error("Invalid QR code — employee not found");
      setLoading(false);
      return;
    }

    const att = await clockIn(employee.id);
    if (att) {
      setLastScanned(employee.full_name);
      setQrCode("");
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <QrCode className="h-4 w-4 text-orange-500" />
          QR Code Attendance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label>Scan or Enter QR Code</Label>
          <Input
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleScan()}
            placeholder="Scan QR code..."
            autoFocus
          />
          <p className="text-xs text-slate-400">Press Enter or click Scan after scanning</p>
        </div>
        <Button onClick={handleScan} loading={loading} disabled={!qrCode.trim()} className="w-full gap-2">
          <QrCode className="h-4 w-4" />
          Process Scan
        </Button>

        {lastScanned && (
          <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-700">
            <CheckCircle className="h-4 w-4" />
            <p className="text-sm font-medium">{lastScanned} — Clocked in successfully!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
