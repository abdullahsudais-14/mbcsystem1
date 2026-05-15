import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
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
        <p className="text-sm text-slate-400 mt-4">No credit card required • 14 days free • Cancel anytime</p>
      </div>
    </section>
  );
}
