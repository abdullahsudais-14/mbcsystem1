import Link from "next/link";
import { ArrowRight, Building2, HardHat, Users } from "lucide-react";

export function CTA() {
  return (
    <section
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900 relative overflow-hidden"
      aria-label="Call to action — Start Free Trial"
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative">
        {/* Icon row */}
        <div className="flex justify-center gap-3 mb-8">
          {[HardHat, Building2, Users].map((Icon, i) => (
            <div
              key={i}
              className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center"
            >
              <Icon className="h-5 w-5 text-orange-400" />
            </div>
          ))}
        </div>

        <h2 className="text-4xl md:text-5xl font-black text-white mb-5 leading-tight">
          Your Construction Business,{" "}
          <span className="text-orange-500">Finally in Control</span>
        </h2>
        <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Join 500+ contractors already running GPS attendance, automated payroll,
          and real-time project tracking on MBC System. Start free — your first
          site is up in under an hour.
        </p>

        {/* Single CTA */}
        <Link
          href="/register"
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-10 py-4 rounded-xl transition-colors shadow-xl shadow-orange-500/30 hover:shadow-orange-500/40"
        >
          Start Free Trial — No Card Required
          <ArrowRight className="h-5 w-5" />
        </Link>

        {/* Fine print */}
        <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-slate-500">
          <span>✓ 14-day full access</span>
          <span>✓ Setup in under a day</span>
          <span>✓ Cancel any time</span>
          <span>✓ All modules included</span>
        </div>
      </div>
    </section>
  );
}
