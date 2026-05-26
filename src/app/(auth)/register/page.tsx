"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useLanguage } from "@/hooks/useLanguage";
import { generateSlug } from "@/lib/utils";
import { toast } from "sonner";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = useSupabase();
  const router = useRouter();
  const { t } = useLanguage();

  const { register, handleSubmit, control, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            company_name: data.companyName,
          },
        },
      });

      if (authError) {
        toast.error(authError.message);
        return;
      }

      if (!authData.user) {
        toast.error(t("auth.registrationFailed"));
        return;
      }

      const slug = generateSlug(data.companyName) + "-" + Math.random().toString(36).slice(2, 6);

      const { error: regError } = await supabase.rpc("register_company", {
        p_user_id:   authData.user.id,
        p_full_name: data.fullName,
        p_email:     data.email,
        p_phone:     data.phone ?? "",
        p_company:   data.companyName,
        p_slug:      slug,
      });

      if (regError) {
        toast.error(regError.message || t("auth.registrationFailed"));
        return;
      }

      toast.success(t("auth.accountCreated"));
      router.push("/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      if (msg.toLowerCase().includes("fetch") || msg.toLowerCase().includes("network")) {
        toast.error(t("errors.network"));
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{t("auth.registerHeading")}</CardTitle>
        <CardDescription>{t("auth.registerSubheading")}</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="companyName">{t("auth.companyNameLabel")}</Label>
            <Input
              id="companyName"
              placeholder={t("auth.companyNamePlaceholder")}
              leftIcon={<Building2 className="h-4 w-4" />}
              {...register("companyName")}
            />
            {errors.companyName && <p className="text-xs text-red-500">{errors.companyName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fullName">{t("auth.fullNameLabel")}</Label>
            <Input
              id="fullName"
              placeholder={t("auth.fullNamePlaceholder")}
              leftIcon={<User className="h-4 w-4" />}
              {...register("fullName")}
            />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">{t("auth.workEmail")}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t("auth.workEmailPlaceholder")}
              leftIcon={<Mail className="h-4 w-4" />}
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">{t("auth.phoneOptional")}</Label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("auth.passwordMin8")}
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register("password")}
            />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" loading={loading}>
            {t("auth.createFreeAccount")}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-sm text-slate-500">
            {t("auth.alreadyHaveAccount")}{" "}
            <Link href="/login" className="text-orange-500 hover:underline font-medium">
              {t("auth.signInLink")}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
