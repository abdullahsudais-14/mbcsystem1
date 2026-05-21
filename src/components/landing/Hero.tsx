import Link from "next/link";
import { ArrowRight, Play, Users, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="pt-32 pb-20 px-4 text-center">
      <div className="max-w-4xl mx-auto">
        <Badge variant="secondary" className="mb-6 px-4 py-1.5">
          🏗️ Built specifically for Construction companies
        </Badge>
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
          The Complete ERP for{" "}
          <span className="text-orange-500">Construction Companies</span>
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
          Manage employees, attendance, payroll, projects, inventory, procurement, and finances — all in one platform. Built for the field and office.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button size="lg" asChild className="text-base h-12 px-8">
            <Link href="/register">
              Start Free 14-Day Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="text-base h-12 px-8">
            <Play className="mr-2 h-4 w-4" />
            Watch Demo
          </Button>
        </div>
        <p className="text-sm text-slate-400 mt-4">No credit card required · 14 days free · Cancel anytime</p>

        {/* Divider for existing users */}
        <div className="flex items-center gap-4 my-8 max-w-xs mx-auto">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Already have an account?</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Portal entry points */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-lg mx-auto">
          {/* Employee portal */}
          <Link
            href="/login/employee"
            className="flex-1 flex items-center gap-3 px-5 py-3.5 rounded-xl border-2 border-orange-200 bg-orange-50 hover:bg-orange-100 hover:border-orange-300 transition-all group text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Users className="h-4.5 w-4.5 text-white h-[18px] w-[18px]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-orange-800">Employee Portal</p>
              <p className="text-xs text-orange-600">Clock in · View salary · Profile</p>
            </div>
            <ArrowRight className="h-4 w-4 text-orange-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
          </Link>

          {/* Admin / manager portal */}
          <Link
            href="/login/admin"
            className="flex-1 flex items-center gap-3 px-5 py-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition-all group text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0 shadow-sm">
              <LayoutDashboard className="h-[18px] w-[18px] text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Admin Dashboard</p>
              <p className="text-xs text-slate-500">Managers · Accountants · Supervisors</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
