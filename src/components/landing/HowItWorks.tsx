import Link from "next/link";
import { ArrowRight, UserPlus, MapPin, BarChart3 } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Register Your Company",
    description:
      "Sign up in 2 minutes. Add your company details, select a plan, and get instant access. No installation, no IT team needed — it runs in your browser and on mobile.",
    time: "2 min",
  },
  {
    number: "02",
    icon: MapPin,
    title: "Add Sites, Workers & Payroll Rules",
    description:
      "Draw GPS boundaries for each construction site. Import your worker list via CSV or add manually. Configure daily wages, monthly salaries, overtime rates, and advance rules once — the system handles calculations automatically.",
    time: "< 1 day",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Manage Everything in Real Time",
    description:
      "Workers clock in via the mobile app (GPS-verified or QR code). Supervisors see live attendance. Payroll calculates itself. Inventory moves with purchase orders. Project progress updates as your team logs work. You get full visibility — from the site and the office.",
    time: "Ongoing",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-orange-400 uppercase tracking-widest mb-3">
            Get Started
          </p>
          <h2
            id="how-it-works-heading"
            className="text-3xl md:text-4xl font-bold text-white mb-4"
          >
            From Signup to Fully Operational in One Day
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            No consultants. No 6-month rollout. MBC System is designed to be live
            and useful within hours — not weeks.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-10 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-orange-500/20 via-orange-500/60 to-orange-500/20" />

          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="relative bg-slate-800 rounded-2xl p-7 border border-slate-700 hover:border-orange-500/40 transition-colors group"
              >
                {/* Step number */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-4xl font-black text-slate-700 select-none">
                    {step.number}
                  </span>
                </div>

                {/* Time badge */}
                <span className="inline-block text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded-full mb-3">
                  ⏱ {step.time}
                </span>

                <h3 className="text-lg font-bold text-white mb-3">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>

                {/* Arrow connector for mobile */}
                {idx < STEPS.length - 1 && (
                  <div className="md:hidden flex justify-center mt-6">
                    <ArrowRight className="h-5 w-5 text-orange-500 rotate-90" />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* CTA below */}
        <div className="text-center mt-12">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors shadow-lg shadow-orange-500/30"
          >
            Set Up Your Company Now
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-sm text-slate-500 mt-3">
            Free 14-day trial · No credit card · Full onboarding guide included
          </p>
        </div>
      </div>
    </section>
  );
}
