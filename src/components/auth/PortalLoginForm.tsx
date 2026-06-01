"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Mail, ArrowLeft, AlertCircle, KeyRound, CheckCircle2, ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";
import { otpEmailSchema, otpCodeSchema, type OtpEmailInput, type OtpCodeInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface PortalConfig {
  type: "employee" | "admin" | "superadmin";
  title: string;
  description: string;
  icon: React.ReactNode;
  accent: {
    bg:     string;
    light:  string;
    border: string;
    text:   string;
    btn:    string;
  };
  defaultDest: string;
}

function resolveDestination(
  role: string | undefined,
  _hintDest: string,
  redirect: string | null,
): string {
  let roleDest = "/dashboard";
  if (role === "employee")    roleDest = "/employee";
  else if (role === "super_admin") roleDest = "/superadmin/dashboard";

  if (redirect && redirect.startsWith("/")) {
    const isEmpPath = redirect.startsWith("/employee");
    const isSAPath  = redirect.startsWith("/superadmin");
    if (role === "employee"    && isEmpPath)           return redirect;
    if (role === "super_admin" && isSAPath)            return redirect;
    if (role !== "employee"    && !isEmpPath && !isSAPath) return redirect;
  }
  return roleDest;
}

interface Props { config: PortalConfig }

export function PortalLoginForm({ config }: Props) {
  const [step,           setStep]           = useState<0 | 1>(0);
  const [email,          setEmail]          = useState("");
  const [loading,        setLoading]        = useState(false);
  const [formError,      setFormError]      = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const supabase     = useSupabase();
  const router       = useRouter();
  const searchParams = useSearchParams();
  const redirect     = searchParams.get("redirect");
  const { t }        = useLanguage();

  const emailForm = useForm<OtpEmailInput>({ resolver: zodResolver(otpEmailSchema) });
  const otpForm   = useForm<OtpCodeInput>({  resolver: zodResolver(otpCodeSchema) });

  // Resend cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setInterval(
      () => setResendCooldown((c) => (c <= 1 ? (clearInterval(id), 0) : c - 1)),
      1_000,
    );
    return () => clearInterval(id);
  }, [resendCooldown]);

  // ── Step 0: send OTP ──────────────────────────────────────────────
  const sendOtp = async ({ email: e }: OtpEmailInput) => {
    setLoading(true);
    setFormError(null);

    const { error } = await supabase.auth.signInWithOtp({
      email: e.trim().toLowerCase(),
      options: {
        // Never create accounts from the login page — only existing users can sign in
        shouldCreateUser: false,
      },
    });

    setLoading(false);

    if (error) {
      // "Email not confirmed" or "User not found" → account doesn't exist
      const msg = error.message.toLowerCase();
      if (msg.includes("not found") || msg.includes("no user") || msg.includes("invalid")) {
        setFormError("No account found with this email. Contact your administrator.");
      } else {
        setFormError(error.message);
      }
      return;
    }

    setEmail(e.trim().toLowerCase());
    setResendCooldown(60);
    toast.success("6-digit code sent — check your inbox");
    setStep(1);
  };

  // ── Step 1: verify OTP ────────────────────────────────────────────
  const verifyOtp = async ({ otp }: OtpCodeInput) => {
    setLoading(true);
    setFormError(null);

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type:  "email",
    });

    if (error) {
      setLoading(false);
      otpForm.setError("otp", { message: error.message });
      return;
    }

    const userId = data.session?.user?.id;
    if (!userId) {
      setLoading(false);
      setFormError("Verification succeeded but session is missing. Please try again.");
      return;
    }

    // Fetch profile to determine correct portal destination
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .single();

    setLoading(false);

    if (!profile?.is_active) {
      await supabase.auth.signOut();
      setFormError("Your account is inactive. Contact your administrator.");
      return;
    }

    // Enforce portal type — prevent employees logging into admin portal etc.
    const role = profile.role as string;
    const isEmployee   = role === "employee";
    const isSuperAdmin = role === "super_admin";

    if (config.type === "employee"   && !isEmployee)   { await supabase.auth.signOut(); setFormError("This portal is for employees only."); return; }
    if (config.type === "superadmin" && !isSuperAdmin) { await supabase.auth.signOut(); setFormError("This portal is for super admins only."); return; }
    if (config.type === "admin"      && (isEmployee || isSuperAdmin)) { await supabase.auth.signOut(); setFormError("Use the correct portal for your role."); return; }

    toast.success(t("auth.welcome"));
    router.push(resolveDestination(role, config.defaultDest, redirect));
  };

  // ── Resend code ───────────────────────────────────────────────────
  const resendCode = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    otpForm.reset();
    setResendCooldown(60);
    toast.success("New code sent");
  };

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="pb-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("auth.allPortals")}
        </Link>

        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-sm", config.accent.bg)}>
            {config.icon}
          </div>
          <div>
            <CardTitle className="text-lg leading-tight">{config.title}</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              {step === 0 ? config.description : `Code sent to ${email}`}
            </CardDescription>
          </div>
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-2 mt-3">
          {[0, 1].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 rounded-full transition-all",
                s === step
                  ? cn("w-6", config.accent.bg)
                  : s < step
                  ? cn("w-3", config.accent.bg, "opacity-60")
                  : "w-3 bg-slate-200",
              )}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">

        {/* ── Step 0: Email ────────────────────────────────────── */}
        {step === 0 && (
          <form onSubmit={emailForm.handleSubmit(sendOtp)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                leftIcon={<Mail className="h-4 w-4" />}
                autoComplete="email"
                {...emailForm.register("email")}
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            {formError && (
              <div className={cn(
                "flex items-start gap-2.5 p-3 rounded-xl border text-xs",
                config.accent.light, config.accent.border,
              )}>
                <AlertCircle className={cn("h-4 w-4 mt-0.5 flex-shrink-0", config.accent.text)} />
                <p className="text-slate-700">{formError}</p>
              </div>
            )}

            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-700">
              A <strong>6-digit code</strong> will be sent to your email. No password needed.
            </div>

            <Button
              type="submit"
              className={cn("w-full h-11 font-semibold", config.accent.btn)}
              loading={loading}
              disabled={loading}
            >
              Send Sign-In Code
            </Button>

            <div className="text-center">
              <Link
                href="/forgot-password"
                className={cn("text-xs hover:underline", config.accent.text)}
              >
                {t("auth.forgotPasswordQ")}
              </Link>
            </div>
          </form>
        )}

        {/* ── Step 1: OTP Code ─────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={otpForm.handleSubmit(verifyOtp)} className="space-y-4">
            <div className="text-center space-y-1">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3",
                config.accent.light,
              )}>
                <KeyRound className={cn("h-6 w-6", config.accent.text)} />
              </div>
              <p className="text-sm font-semibold text-slate-800">Enter your sign-in code</p>
              <p className="text-xs text-slate-500">
                Sent to <span className="font-medium text-slate-700">{email}</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="otp">6-Digit Code</Label>
              <Input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                autoComplete="one-time-code"
                {...otpForm.register("otp")}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                  otpForm.setValue("otp", val);
                }}
              />
              {otpForm.formState.errors.otp && (
                <p className="text-xs text-red-500 text-center">
                  {otpForm.formState.errors.otp.message}
                </p>
              )}
            </div>

            {formError && (
              <div className={cn(
                "flex items-start gap-2.5 p-3 rounded-xl border text-xs",
                config.accent.light, config.accent.border,
              )}>
                <AlertCircle className={cn("h-4 w-4 mt-0.5 flex-shrink-0", config.accent.text)} />
                <p className="text-slate-700">{formError}</p>
              </div>
            )}

            <Button
              type="submit"
              className={cn("w-full h-11 font-semibold gap-2", config.accent.btn)}
              loading={loading}
              disabled={loading}
            >
              <ShieldCheck className="h-4 w-4" /> Verify &amp; Sign In
            </Button>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => { setStep(0); setFormError(null); otpForm.reset(); }}
                className="hover:text-slate-600 flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="h-3 w-3" /> Change email
              </button>
              <button
                type="button"
                onClick={resendCode}
                disabled={resendCooldown > 0 || loading}
                className={cn(
                  "transition-colors",
                  resendCooldown > 0
                    ? "text-slate-300 cursor-default"
                    : "hover:text-orange-500",
                )}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            </div>

            <div className={cn(
              "flex items-center gap-2 p-3 rounded-xl border text-xs",
              config.accent.light, config.accent.border,
            )}>
              <CheckCircle2 className={cn("h-4 w-4 flex-shrink-0", config.accent.text)} />
              <p className="text-slate-600">
                Check your spam folder if you don&apos;t see the email within 1 minute.
              </p>
            </div>
          </form>
        )}

      </CardContent>
    </Card>
  );
}
