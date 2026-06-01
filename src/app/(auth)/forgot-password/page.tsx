"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Mail, ArrowLeft, KeyRound, Lock, Eye, EyeOff,
  CheckCircle2, ShieldCheck, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useLanguage } from "@/hooks/useLanguage";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ── Schemas ───────────────────────────────────────────────────────────────────

const emailSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "Must be exactly 6 digits"),
});

const passwordSchema = z
  .object({
    password:        z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path:    ["confirmPassword"],
  });

type EmailInput    = z.infer<typeof emailSchema>;
type OtpInput      = z.infer<typeof otpSchema>;
type PasswordInput = z.infer<typeof passwordSchema>;

// ── Step indicator ────────────────────────────────────────────────────────────

const STEPS = ["Enter Email", "Verify Code", "New Password"];

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-5">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all",
            i < step  ? "bg-orange-500 text-white" :
            i === step ? "bg-orange-500 text-white ring-4 ring-orange-100" :
                         "bg-slate-100 text-slate-400"
          )}>
            {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
          </div>
          <span className={cn(
            "text-xs font-medium hidden sm:block",
            i <= step ? "text-slate-800" : "text-slate-400"
          )}>
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <div className={cn("w-8 h-0.5 rounded", i < step ? "bg-orange-400" : "bg-slate-200")} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ForgotPasswordPage() {
  const router   = useRouter();
  const supabase = useSupabase();
  const { t }    = useLanguage();

  const [step,         setStep]         = useState(0);
  const [email,        setEmail]        = useState("");
  const [loading,      setLoading]      = useState(false);
  const [showPw,       setShowPw]       = useState(false);
  const [showConfPw,   setShowConfPw]   = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const emailForm = useForm<EmailInput>({    resolver: zodResolver(emailSchema) });
  const otpForm   = useForm<OtpInput>({      resolver: zodResolver(otpSchema) });
  const pwForm    = useForm<PasswordInput>({ resolver: zodResolver(passwordSchema) });

  // Cooldown timer for resend
  function startCooldown() {
    setResendCooldown(60);
    const iv = setInterval(() => {
      setResendCooldown((c) => {
        if (c <= 1) { clearInterval(iv); return 0; }
        return c - 1;
      });
    }, 1_000);
  }

  // ── Step 0: send OTP via password-reset email ─────────────────────
  const requestOtp = async ({ email: e }: EmailInput) => {
    setLoading(true);
    // resetPasswordForEmail triggers the "Reset Password" email template.
    // That template must use {{ .Token }} (not {{ .ConfirmationURL }})
    // so the user receives a 6-digit numeric code.
    const { error } = await supabase.auth.resetPasswordForEmail(e);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    setEmail(e);
    startCooldown();
    toast.success("Reset code sent — check your inbox");
    setStep(1);
  };

  // ── Step 1: verify the numeric OTP ───────────────────────────────
  const verifyOtp = async ({ otp }: OtpInput) => {
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type:  "recovery",
    });
    setLoading(false);
    if (error) {
      otpForm.setError("otp", { message: error.message });
      return;
    }
    toast.success("Code verified — set your new password");
    setStep(2);
  };

  // ── Step 2: set new password (session already active from verifyOtp) ─
  const updatePassword = async ({ password }: PasswordInput) => {
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    await supabase.auth.signOut();
    toast.success("Password updated! Please log in with your new password.");
    setStep(3);
  };

  const resendCode = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    startCooldown();
    otpForm.reset();
    toast.success("New reset code sent");
  };

  // ── Done ──────────────────────────────────────────────────────────
  if (step === 3) {
    return (
      <Card className="shadow-2xl border-slate-200 bg-white">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Password Updated</h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Your password has been reset successfully. Please log in with your new password.
            </p>
          </div>
          <Button
            className="bg-orange-500 hover:bg-orange-600 text-white"
            onClick={() => router.push("/login")}
          >
            Go to Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center gap-3 justify-center mb-2">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div className="text-left">
            <CardTitle className="text-base leading-tight">{t("auth.resetPassword")}</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              {step === 0 && "We'll email you a 6-digit reset code"}
              {step === 1 && `Code sent to ${email}`}
              {step === 2 && "Almost done — choose a new password"}
            </CardDescription>
          </div>
        </div>
        <StepIndicator step={step} />
      </CardHeader>

      <CardContent className="pt-0 space-y-5">

        {/* ── Step 0: Email ─────────────────────────────────────── */}
        {step === 0 && (
          <form onSubmit={emailForm.handleSubmit(requestOtp)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                leftIcon={<Mail className="h-4 w-4" />}
                {...emailForm.register("email")}
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-700">
              A <strong>6-digit code</strong> will be sent to your email. Enter it on the next step to verify your identity.
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              loading={loading}
            >
              {t("auth.sendResetLink") || "Send Reset Code"}
            </Button>

            <div className="text-center">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700">
                <ArrowLeft className="h-4 w-4" />
                {t("auth.backToSignIn")}
              </Link>
            </div>
          </form>
        )}

        {/* ── Step 1: OTP ───────────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={otpForm.handleSubmit(verifyOtp)} className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-3">
                <KeyRound className="h-6 w-6 text-blue-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Enter your reset code</p>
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
                className="text-center text-xl tracking-widest font-mono"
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

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              loading={loading}
            >
              Verify Code
            </Button>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => { setStep(0); otpForm.reset(); }}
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
                  resendCooldown > 0 ? "text-slate-300 cursor-default" : "hover:text-orange-500"
                )}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* ── Step 2: New Password ──────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={pwForm.handleSubmit(updatePassword)} className="space-y-4">
            <div className="text-center space-y-1 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-3">
                <Lock className="h-6 w-6 text-emerald-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Set your new password</p>
              <p className="text-xs text-slate-500">for <strong>{email}</strong></p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                leftIcon={<Lock className="h-4 w-4" />}
                rightIcon={
                  <button type="button" onClick={() => setShowPw(!showPw)} className="hover:text-slate-600">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...pwForm.register("password")}
              />
              {pwForm.formState.errors.password && (
                <p className="text-xs text-red-500">{pwForm.formState.errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showConfPw ? "text" : "password"}
                placeholder="Re-enter password"
                leftIcon={<Lock className="h-4 w-4" />}
                rightIcon={
                  <button type="button" onClick={() => setShowConfPw(!showConfPw)} className="hover:text-slate-600">
                    {showConfPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...pwForm.register("confirmPassword")}
              />
              {pwForm.formState.errors.confirmPassword && (
                <p className="text-xs text-red-500">{pwForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              loading={loading}
            >
              Update Password
            </Button>
          </form>
        )}

      </CardContent>
    </Card>
  );
}
