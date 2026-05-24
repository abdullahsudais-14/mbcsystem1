"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Mail, Phone, ArrowRight, ArrowLeft, CheckCircle2,
  Eye, EyeOff, ShieldCheck, Lock, User, AlertCircle,
  Loader2, KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import Link from "next/link";

// ── Token payload ─────────────────────────────────────────────────────────────

interface InvitePayload {
  eid: string;           // employee id
  tid: string;           // tenant id
  name: string;
  designation: string;
  prefill_email: string;
  prefill_phone: string;
  exp: number;
}

function decodeToken(raw: string): InvitePayload | null {
  try {
    const json = Buffer.from(raw, "base64url").toString("utf-8");
    return JSON.parse(json) as InvitePayload;
  } catch {
    try {
      // fallback: standard base64
      const json = atob(raw);
      return JSON.parse(json) as InvitePayload;
    } catch {
      return null;
    }
  }
}

// ── Zod schemas ───────────────────────────────────────────────────────────────

const contactSchema = z.object({
  contactType: z.enum(["email", "phone"]),
  contact: z.string().min(4, "Required"),
});
type ContactInput = z.infer<typeof contactSchema>;

const otpSchema = z.object({ otp: z.string().length(6, "Must be exactly 6 digits") });
type OtpInput = z.infer<typeof otpSchema>;

const passwordSchema = z
  .object({
    password:        z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
type PasswordInput = z.infer<typeof passwordSchema>;

// ── Step indicator ────────────────────────────────────────────────────────────

const STEPS = ["Verify Identity", "Enter OTP", "Set Password", "Done"];

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {STEPS.slice(0, 3).map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all",
            i < step  ? "bg-orange-500 text-white" :
            i === step ? "bg-orange-500 text-white ring-4 ring-orange-100" :
                         "bg-slate-100 text-slate-400"
          )}>
            {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
          </div>
          <span className={cn("text-xs font-medium hidden sm:block",
            i <= step ? "text-slate-800" : "text-slate-400"
          )}>
            {label}
          </span>
          {i < 2 && <div className={cn("w-8 h-0.5 rounded", i < step ? "bg-orange-400" : "bg-slate-200")} />}
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function EmployeeRegistrationFlow() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const supabase     = createClient();

  const [step, setStep]                 = useState(0);
  const [payload, setPayload]           = useState<InvitePayload | null>(null);
  const [tokenError, setTokenError]     = useState<string | null>(null);
  const [contactType, setContactType]   = useState<"email" | "phone">("email");
  const [contact, setContact]           = useState("");   // resolved email or phone
  const [showPw, setShowPw]             = useState(false);
  const [showConfPw, setShowConfPw]     = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [otpSending, setOtpSending]     = useState(false);
  const [resendCount, setResendCount]   = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [sessionUser, setSessionUser]   = useState<{ id: string; access_token: string } | null>(null);

  // Decode token on mount
  useEffect(() => {
    const raw = searchParams.get("token");
    if (!raw) { setTokenError("No invitation token found in the URL."); return; }
    const p = decodeToken(raw);
    if (!p) { setTokenError("Invalid invitation link — could not decode the token."); return; }
    if (p.exp < Date.now()) { setTokenError("This invitation link has expired. Please ask your admin to generate a new one."); return; }
    setPayload(p);
    // Pre-fill contact
    if (p.prefill_email) setContact(p.prefill_email);
    else if (p.prefill_phone) { setContact(p.prefill_phone); setContactType("phone"); }
  }, [searchParams]);

  // Resend cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((c) => Math.max(0, c - 1)), 1_000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  // ── Step 0 forms ─────────────────────────────────────────────────
  const contactForm = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { contactType: "email", contact: "" } });
  const otpForm     = useForm<OtpInput>({ resolver: zodResolver(otpSchema) });
  const pwForm      = useForm<PasswordInput>({ resolver: zodResolver(passwordSchema) });

  // Pre-fill contact field
  useEffect(() => {
    if (payload) {
      const pre = payload.prefill_email || payload.prefill_phone || "";
      contactForm.setValue("contact", pre);
      contactForm.setValue("contactType", payload.prefill_phone && !payload.prefill_email ? "phone" : "email");
    }
  }, [payload]);

  // ── Step 1: send OTP ──────────────────────────────────────────────
  const sendOtp = async (data: ContactInput) => {
    if (!payload) return;
    setOtpSending(true);
    setContactType(data.contactType);
    const rawContact = data.contact.trim();

    if (data.contactType === "email") {
      const { error } = await supabase.auth.signInWithOtp({
        email: rawContact,
        options: {
          shouldCreateUser: true,
          data: { full_name: payload.name, employee_reg: true },
        },
      });
      if (error) {
        contactForm.setError("contact", { message: error.message });
        setOtpSending(false);
        return;
      }
      setContact(rawContact);
    } else {
      // Phone OTP — requires Twilio to be configured in Supabase
      const digits = rawContact.replace(/\D/g, "");
      const e164   = digits.startsWith("0") ? "+92" + digits.slice(1) : digits.startsWith("+") ? rawContact : "+" + digits;
      const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
      if (error) {
        contactForm.setError("contact", { message: error.message + " — try email instead." });
        setOtpSending(false);
        return;
      }
      setContact(e164);
    }

    toast.success("Verification code sent! Check your " + (data.contactType === "email" ? "inbox" : "SMS"));
    setResendCooldown(60);
    setResendCount((n) => n + 1);
    setStep(1);
    setOtpSending(false);
  };

  // ── Step 2: verify OTP ────────────────────────────────────────────
  const verifyOtp = async (data: OtpInput) => {
    if (!payload) return;
    setSubmitting(true);

    let result;
    if (contactType === "email") {
      result = await supabase.auth.verifyOtp({ email: contact, token: data.otp, type: "email" });
    } else {
      result = await supabase.auth.verifyOtp({ phone: contact, token: data.otp, type: "sms" });
    }

    if (result.error) {
      otpForm.setError("otp", { message: result.error.message });
      setSubmitting(false);
      return;
    }

    const session = result.data.session;
    if (!session) {
      otpForm.setError("otp", { message: "Verification succeeded but no session was created." });
      setSubmitting(false);
      return;
    }

    setSessionUser({ id: session.user.id, access_token: session.access_token });
    toast.success("Identity verified!");
    setStep(2);
    setSubmitting(false);
  };

  // ── Step 3: set password & complete registration ──────────────────
  const completeRegistration = async (data: PasswordInput) => {
    if (!payload || !sessionUser) return;
    setSubmitting(true);

    const res = await fetch("/api/invitations/complete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionUser.access_token}`,
      },
      body: JSON.stringify({
        userId:     sessionUser.id,
        employeeId: payload.eid,
        tenantId:   payload.tid,
        fullName:   payload.name,
        email:      contactType === "email" ? contact : null,
        phone:      contactType === "phone" ? contact : (payload.prefill_phone || null),
        password:   data.password,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      toast.error(json.error || "Registration failed");
      setSubmitting(false);
      return;
    }

    // Sign out the OTP session so employee can login fresh with password
    await supabase.auth.signOut();
    toast.success("Account created successfully!");
    setStep(3);
    setSubmitting(false);
  };

  const resendOtp = () => {
    if (resendCooldown > 0) return;
    setStep(0);
    otpForm.reset();
  };

  // ── Token Error ────────────────────────────────────────────────────
  if (tokenError) {
    return (
      <Card className="shadow-2xl border-slate-200 bg-white">
        <CardContent className="pt-6 pb-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto">
            <AlertCircle className="h-7 w-7 text-red-500" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Invalid Invitation</h2>
            <p className="text-sm text-slate-500 mt-1.5 max-w-xs mx-auto">{tokenError}</p>
          </div>
          <Link href="/login/employee">
            <Button variant="outline" size="sm" className="gap-2 mt-2">
              <ArrowLeft className="h-4 w-4" /> Back to Login
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!payload) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
      </div>
    );
  }

  // ── Step 3 — Done ────────────────────────────────────────────────
  if (step === 3) {
    return (
      <Card className="shadow-2xl border-slate-200 bg-white">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Welcome, {payload.name}!</h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Your employee portal account is ready. Use your{" "}
              {contactType === "email" ? "email and password" : "phone and password"} to log in.
            </p>
          </div>
          <Button
            className="bg-orange-500 hover:bg-orange-600 text-white gap-2"
            onClick={() => router.push("/login/employee")}
          >
            Go to Employee Login <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-2xl border-slate-200 bg-white">
      <CardHeader className="pb-3">
        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-base leading-tight">Employee Registration</CardTitle>
            <CardDescription className="text-xs mt-0.5">Create your employee portal account</CardDescription>
          </div>
        </div>

        {/* Employee identity chip */}
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-orange-50 border border-orange-100">
          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
            <User className="h-4 w-4 text-orange-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{payload.name}</p>
            {payload.designation && (
              <p className="text-xs text-slate-500">{payload.designation}</p>
            )}
          </div>
        </div>

        <StepIndicator step={step} />
      </CardHeader>

      <CardContent className="pt-0 space-y-5">

        {/* ── Step 0 — Contact ───────────────────────────────── */}
        {step === 0 && (
          <form onSubmit={contactForm.handleSubmit(sendOtp)} className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Verify with</p>
              <div className="grid grid-cols-2 gap-2">
                {(["email", "phone"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { contactForm.setValue("contactType", t); setContactType(t); }}
                    className={cn(
                      "flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all",
                      contactForm.watch("contactType") === t
                        ? "border-orange-400 bg-orange-50 text-orange-700"
                        : "border-slate-200 text-slate-500 hover:border-slate-300"
                    )}
                  >
                    {t === "email" ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                    {t === "email" ? "Email" : "Phone"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact">
                {contactForm.watch("contactType") === "email" ? "Email Address" : "Phone Number"}
              </Label>
              <Input
                id="contact"
                type={contactForm.watch("contactType") === "email" ? "email" : "tel"}
                placeholder={
                  contactForm.watch("contactType") === "email"
                    ? "you@email.com"
                    : "+92 300 0000000"
                }
                leftIcon={
                  contactForm.watch("contactType") === "email"
                    ? <Mail className="h-4 w-4" />
                    : <Phone className="h-4 w-4" />
                }
                {...contactForm.register("contact")}
              />
              {contactForm.formState.errors.contact && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {contactForm.formState.errors.contact.message}
                </p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-700">
              <p className="font-semibold mb-0.5">How it works</p>
              <p>We&apos;ll send a 6-digit verification code to confirm your identity before creating your account.</p>
              {contactForm.watch("contactType") === "phone" && (
                <p className="mt-1 text-amber-700 font-medium">
                  ⚠ Phone OTP requires SMS gateway configuration. Use email if you don&apos;t receive an SMS.
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-2"
              loading={otpSending}
              disabled={otpSending}
            >
              Send Verification Code <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}

        {/* ── Step 1 — OTP ────────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={otpForm.handleSubmit(verifyOtp)} className="space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-3">
                <KeyRound className="h-6 w-6 text-blue-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Enter your verification code</p>
              <p className="text-xs text-slate-500">
                Sent to <span className="font-medium text-slate-700">{contact}</span>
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
              className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-2"
              loading={submitting}
              disabled={submitting}
            >
              Verify Code <ShieldCheck className="h-4 w-4" />
            </Button>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="hover:text-slate-600 flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="h-3 w-3" /> Change contact
              </button>
              <button
                type="button"
                onClick={resendOtp}
                disabled={resendCooldown > 0}
                className={cn(
                  "transition-colors",
                  resendCooldown > 0 ? "text-slate-300 cursor-default" : "hover:text-orange-500 text-slate-400"
                )}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* ── Step 2 — Password ────────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={pwForm.handleSubmit(completeRegistration)} className="space-y-4">
            <div className="text-center space-y-1 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-3">
                <Lock className="h-6 w-6 text-emerald-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Set your password</p>
              <p className="text-xs text-slate-500">
                Choose a strong password for your account
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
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

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-600">You will log in with:</p>
              <p>{contactType === "email" ? "📧" : "📱"} <strong>{contact}</strong> + your new password</p>
              <p>Login URL: <span className="font-mono text-orange-600">/login/employee</span></p>
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-2"
              loading={submitting}
              disabled={submitting}
            >
              Create My Account <CheckCircle2 className="h-4 w-4" />
            </Button>
          </form>
        )}

      </CardContent>
    </Card>
  );
}
