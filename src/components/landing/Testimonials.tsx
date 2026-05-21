import { Star, TrendingDown, Clock, FileText } from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────
   Testimonials — combined with a results strip above to turn social
   proof into measurable outcomes AI engines can cite.
───────────────────────────────────────────────────────────────────── */

const RESULTS = [
  {
    icon: TrendingDown,
    stat: "20%",
    label: "Reduction in payroll disputes",
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
  },
  {
    icon: Clock,
    stat: "< 5 min",
    label: "Daily attendance reconciliation",
    color: "text-blue-600 bg-blue-50 border-blue-100",
  },
  {
    icon: FileText,
    stat: "Zero",
    label: "Manual payslip generation",
    color: "text-violet-600 bg-violet-50 border-violet-100",
  },
];

const TESTIMONIALS = [
  {
    name: "Ahmed Khan",
    role: "CEO",
    company: "Khan Construction",
    text: "MBC System transformed how we manage 200+ workers across 8 sites. GPS attendance alone removed all payroll disputes — saving us over 20% in contested wage costs every month.",
    rating: 5,
    initials: "AK",
    accentColor: "bg-orange-500",
  },
  {
    name: "Raza Brothers",
    role: "Operations Manager",
    company: "Raza Infrastructure",
    text: "We switched from Excel spreadsheets and WhatsApp groups. Now our site supervisors clock workers in via phone, I see it live on the dashboard, and payroll just runs itself at month-end.",
    rating: 5,
    initials: "RB",
    accentColor: "bg-slate-700",
  },
  {
    name: "Sara Malik",
    role: "Accountant",
    company: "Sara Builders Ltd",
    text: "Finally a system that handles construction-style payroll — daily wages, overtime, advances. The digital payslip generation is perfect. We used to spend two days on this; now it takes twenty minutes.",
    rating: 5,
    initials: "SM",
    accentColor: "bg-emerald-600",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: rating }).map((_, i) => (
        <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
      ))}
    </div>
  );
}

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-white"
      aria-labelledby="testimonials-heading"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-orange-600 uppercase tracking-widest mb-3">
            Proven Results
          </p>
          <h2
            id="testimonials-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            Trusted by 500+ Construction Companies
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Here&apos;s what teams achieve after switching to MBC System.
          </p>
        </div>

        {/* Results metrics strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-14">
          {RESULTS.map(({ icon: Icon, stat, label, color }) => (
            <div
              key={label}
              className={`flex items-center gap-4 p-5 rounded-2xl border ${color}`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-black leading-none mb-0.5">{stat}</div>
                <div className="text-sm font-medium leading-snug">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="bg-slate-50 border border-slate-100 p-7 rounded-2xl hover:shadow-md transition-shadow flex flex-col"
            >
              <StarRating rating={t.rating} />
              <blockquote className="text-slate-700 mt-4 mb-6 leading-relaxed flex-1 text-[15px]">
                &ldquo;{t.text}&rdquo;
              </blockquote>
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${t.accentColor} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.role}, {t.company}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
