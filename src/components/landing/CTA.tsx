import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="py-20 px-4 bg-slate-900 text-white">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Transform Your Construction Business?
        </h2>
        <p className="text-lg text-slate-400 mb-8">
          Start your free 14-day trial today. No credit card required. Setup in minutes.
        </p>
        <Button size="lg" asChild className="text-base h-12 px-8">
          <Link href="/register">
            Start Free Trial Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
        <p className="text-sm text-slate-500 mt-4">Trusted by 500+ construction companies worldwide</p>
      </div>
    </section>
  );
}
