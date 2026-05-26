"use client";

/**
 * InviteDialog
 *
 * Clean, focused dialog for generating & sharing an employee
 * self-registration invite link. Auto-generates on open.
 * Each employee gets their own unique link.
 */

import { useEffect, useState, useCallback } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Copy, Check, RefreshCw, Mail, MessageCircle,
  Link2, Clock, UserCheck, ShieldCheck, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";

interface InviteDialogProps {
  open:       boolean;
  onClose:    () => void;
  employeeId: string;
  employeeName: string;
  employeeEmail?: string | null;
  employeePhone?: string | null;
}

export function InviteDialog({
  open, onClose, employeeId, employeeName, employeeEmail, employeePhone,
}: InviteDialogProps) {
  const { t, locale } = useLanguage();
  const [inviteUrl,  setInviteUrl]  = useState<string | null>(null);
  const [expiresAt,  setExpiresAt]  = useState<string | null>(null);
  const [loading,    setLoading]    = useState(false);
  const [copied,     setCopied]     = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    setInviteUrl(null);
    try {
      const res = await fetch("/api/invitations/generate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ employeeId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || t("errors.loadFailed"));
        return;
      }
      setInviteUrl(json.inviteUrl);
      setExpiresAt(json.expiresAt);
    } catch {
      setError(t("errors.network"));
    } finally {
      setLoading(false);
    }
  }, [employeeId, t]);

  // Auto-generate when dialog opens
  useEffect(() => {
    if (open) {
      setInviteUrl(null);
      setExpiresAt(null);
      setCopied(false);
      setError(null);
      generate();
    }
  }, [open, generate]);

  const handleCopy = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    toast.success(t("employees.linkCopied"));
    setTimeout(() => setCopied(false), 2500);
  };

  const handleEmail = () => {
    if (!inviteUrl) return;
    const subject = encodeURIComponent("Your Employee Portal Invitation");
    const body = encodeURIComponent(
      `Hi ${employeeName},\n\nYou've been invited to create your Employee Portal account.\n\nClick the link below to register:\n${inviteUrl}\n\nThis link expires in 7 days. You'll verify via OTP and set your own password.\n\nRegards,\nYour Company Admin`
    );
    window.open(`mailto:${employeeEmail ?? ""}?subject=${subject}&body=${body}`);
  };

  const handleWhatsApp = () => {
    if (!inviteUrl) return;
    const phone = (employeePhone ?? "").replace(/[^0-9]/g, "");
    const msg = encodeURIComponent(
      `Hi ${employeeName}! 👋\n\nYou've been invited to register on the Employee Portal.\n\nClick here to create your account:\n${inviteUrl}\n\n_(Link valid for 7 days)_`
    );
    const url = phone
      ? `https://wa.me/${phone}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
    window.open(url, "_blank");
  };

  const expiryLabel = expiresAt
    ? new Date(expiresAt).toLocaleDateString(locale, { weekday: "long", month: "short", day: "numeric" })
    : null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
              <Link2 className="h-4 w-4 text-orange-600" />
            </div>
            {t("employees.inviteLinkFor", { name: employeeName })}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">

          {/* How it works */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Link2,       labelKey: "employees.inviteStepShare", subKey: "employees.inviteSubShare" },
              { icon: ShieldCheck, labelKey: "employees.inviteStepOtp",   subKey: "employees.inviteSubOtp"   },
              { icon: UserCheck,   labelKey: "employees.inviteStepDone",  subKey: "employees.inviteSubDone"  },
            ].map(({ icon: Icon, labelKey, subKey }) => (
              <div key={labelKey} className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <Icon className="h-4 w-4 text-orange-500 mx-auto mb-1" />
                <p className="text-[11px] font-semibold text-slate-700">{t(labelKey)}</p>
                <p className="text-[10px] text-slate-400">{t(subKey)}</p>
              </div>
            ))}
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <Loader2 className="h-7 w-7 animate-spin text-orange-500" />
              <p className="text-sm text-slate-500">{t("employees.generatingLink")}</p>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-center space-y-3">
              <p className="text-sm font-semibold text-red-700">{error}</p>
              <Button size="sm" variant="outline" onClick={generate} className="gap-2">
                <RefreshCw className="h-3.5 w-3.5" /> {t("common.tryAgain")}
              </Button>
            </div>
          )}

          {/* Success state */}
          {!loading && inviteUrl && (
            <div className="space-y-3">

              {/* Link box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{t("employees.uniqueInviteLink")}</p>
                  {expiryLabel && (
                    <span className="flex items-center gap-1 text-[10px] text-amber-600 font-medium">
                      <Clock className="h-3 w-3" /> {t("employees.linkExpires", { date: expiryLabel })}
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-slate-700 break-all leading-relaxed select-all">
                  {inviteUrl}
                </p>
              </div>

              {/* Primary copy button */}
              <Button
                className="w-full gap-2 h-11"
                onClick={handleCopy}
              >
                {copied
                  ? <><Check className="h-4 w-4" /> {t("common.copied")}</>
                  : <><Copy className="h-4 w-4" /> {t("employees.copyInviteLink")}</>
                }
              </Button>

              {/* Secondary share options */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs"
                  onClick={handleWhatsApp}
                >
                  <MessageCircle className="h-3.5 w-3.5 text-green-600" />
                  {t("employees.whatsapp")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs"
                  onClick={handleEmail}
                  disabled={!employeeEmail}
                >
                  <Mail className="h-3.5 w-3.5 text-blue-500" />
                  {employeeEmail ? t("employees.sendEmail") : t("employees.noEmail")}
                </Button>
              </div>

              {/* Regenerate */}
              <button
                onClick={generate}
                className="w-full text-xs text-slate-400 hover:text-slate-600 flex items-center justify-center gap-1.5 py-1 transition-colors"
              >
                <RefreshCw className="h-3 w-3" /> {t("employees.generateNewLink")}
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
