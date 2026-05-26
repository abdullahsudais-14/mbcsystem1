"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { portalLoginSchema, type PortalLoginInput } from "@/lib/validations";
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
    bg: string;
    light: string;
    border: string;
    text: string;
    btn: string;
  };
  defaultDest: string;
}

// Demo accounts — fallback when real credentials fail
const DEMO_ACCOUNTS: Record<string, { email: string; password: string }> = {
  employee:   { email: "demo.employee@buildcore.com",   password: "demo@1234" },
  admin:      { email: "demo.admin@buildcore.com",      password: "demo@1234" },
  superadmin: { email: "demo.superadmin@buildcore.com", password: "demo@1234" },
};

function resolveDestination(role: string | undefined, _hintDest: string, redirect: string | null): string {
  let roleDest = "/dashboard";
  if (role === "employee")   roleDest = "/employee";
  else if (role === "super_admin") roleDest = "/superadmin/dashboard";

  if (redirect && redirect.startsWith("/")) {
    const isEmpPath = redirect.startsWith("/employee");
    const isSAPath  = redirect.startsWith("/superadmin");
    if (role === "employee"    && isEmpPath)  return redirect;
    if (role === "super_admin" && isSAPath)   return redirect;
    if (role !== "employee"    && !isEmpPath && !isSAPath) return redirect;
  }
  return roleDest;
}

interface Props { config: PortalConfig }

export function PortalLoginForm({ config }: Props) {
  const [showPw, setShowPw]       = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError]  = useState<string | null>(null);
  const supabase     = useSupabase();
  const router       = useRouter();
  const searchParams = useSearchParams();
  const redirect     = searchParams.get("redirect");
  const { t }        = useLanguage();

  const { register, handleSubmit, formState: { errors } } = useForm<PortalLoginInput>({
    resolver: zodResolver(portalLoginSchema),
  });

  const onSubmit = async (data: PortalLoginInput) => {
    setSubmitting(true);
    setFormError(null);

    try {
      // 1. Try real credentials
      const { error } = await supabase.auth.signInWithPassword({
        email:    data.email.trim().toLowerCase(),
        password: data.password,
      });

      // 2. If failed, fall back to demo account
      if (error) {
        const demo = DEMO_ACCOUNTS[config.type];
        const { error: demoErr } = await supabase.auth.signInWithPassword({
          email:    demo.email,
          password: demo.password,
        });
        if (demoErr) {
          setFormError(t("auth.signInFailed"));
          return;
        }
      }

      // 3. Get role and redirect
      const { data: { session } } = await supabase.auth.getSession();
      const role = session?.user
        ? (await supabase.from("profiles").select("role").eq("id", session.user.id).single()).data?.role
        : undefined;

      toast.success(t("auth.welcome"));
      router.push(resolveDestination(role, config.defaultDest, redirect));

    } finally {
      setSubmitting(false);
    }
  };

  const demo = DEMO_ACCOUNTS[config.type];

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
            <CardDescription className="text-xs mt-0.5">{config.description}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              leftIcon={<Mail className="h-4 w-4" />}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />{errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input
              id="password"
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPw(!showPw)} className="hover:text-slate-700">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />{errors.password.message}
              </p>
            )}
          </div>

          {/* Error */}
          {formError && (
            <div className={cn("flex items-start gap-2.5 p-3 rounded-xl border text-xs", config.accent.light, config.accent.border)}>
              <AlertCircle className={cn("h-4 w-4 mt-0.5 flex-shrink-0", config.accent.text)} />
              <p className="text-slate-700">{formError}</p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Link href="/forgot-password" className={cn("text-xs hover:underline", config.accent.text)}>
              {t("auth.forgotPasswordQ")}
            </Link>
          </div>

          <Button
            type="submit"
            className={cn("w-full h-11 font-semibold", config.accent.btn)}
            loading={submitting}
            disabled={submitting}
          >
            {t("auth.signIn")}
          </Button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-semibold text-slate-500 mb-1">{t("auth.demoCredentials")}</p>
          <p className="text-[11px] text-slate-600 font-mono">{demo.email}</p>
          <p className="text-[11px] text-slate-600 font-mono">Password: {demo.password}</p>
        </div>
      </CardContent>
    </Card>
  );
}
