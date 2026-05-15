"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Mail, Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { generateSlug } from "@/lib/utils";
import { toast } from "sonner";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = useSupabase();
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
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
        toast.error("Registration failed");
        return;
      }

      const slug = generateSlug(data.companyName) + "-" + Math.random().toString(36).slice(2, 6);

      const { data: tenantData, error: tenantError } = await supabase
        .from("tenants")
        .insert({
          name: data.companyName,
          slug,
          email: data.email,
          phone: data.phone || null,
          subscription_plan: "trial",
          subscription_status: "active",
          max_employees: 5,
        })
        .select()
        .single();

      if (tenantError) {
        toast.error("Failed to create company account");
        return;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: authData.user.id,
          tenant_id: tenantData.id,
          full_name: data.fullName,
          email: data.email,
          phone: data.phone || null,
          role: "admin",
          is_active: true,
        });

      if (profileError) {
        toast.error("Failed to create profile");
        return;
      }

      toast.success("Account created! Please check your email to verify.");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">Register Your Company</CardTitle>
        <CardDescription>Start your 14-day free trial — no credit card required</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              placeholder="ABC Construction Ltd"
              leftIcon={<Building2 className="h-4 w-4" />}
              {...register("companyName")}
            />
            {errors.companyName && <p className="text-xs text-red-500">{errors.companyName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fullName">Your Full Name</Label>
            <Input
              id="fullName"
              placeholder="John Smith"
              leftIcon={<User className="h-4 w-4" />}
              {...register("fullName")}
            />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Work Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@company.com"
              leftIcon={<Mail className="h-4 w-4" />}
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone (Optional)</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 234 567 8900"
              leftIcon={<Phone className="h-4 w-4" />}
              {...register("phone")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 characters"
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
            Create Free Account
          </Button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="text-orange-500 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
