"use client";

import { Star, TrendingDown, Clock, FileText } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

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
  const { t } = useLanguage();

  const RESULTS = [
    {
      icon: TrendingDown,
      statKey: "landing.testimonials.result1Stat",
      labelKey: "landing.testimonials.result1Label",
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      icon: Clock,
      statKey: "landing.testimonials.result2Stat",
      labelKey: "landing.testimonials.result2Label",
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      icon: FileText,
      statKey: "landing.testimonials.result3Stat",
      labelKey: "landing.testimonials.result3Label",
      color: "text-violet-600 bg-violet-50 border-violet-100",
    },
  ];

  const TESTIMONIALS = [
    {
      nameKey: "landing.testimonials.t1Name",
      roleKey: "landing.testimonials.t1Role",
      companyKey: "landing.testimonials.t1Company",
      textKey: "landing.testimonials.t1Text",
      rating: 5,
      initials: "AK",
      accentColor: "bg-orange-500",
    },
    {
      nameKey: "landing.testimonials.t2Name",
      roleKey: "landing.testimonials.t2Role",
      companyKey: "landing.testimonials.t2Company",
      textKey: "landing.testimonials.t2Text",
      rating: 5,
      initials: "RB",
      accentColor: "bg-slate-700",
    },
    {
      nameKey: "landing.testimonials.t3Name",
      roleKey: "landing.testimonials.t3Role",
      companyKey: "landing.testimonials.t3Company",
      textKey: "landing.testimonials.t3Text",
      rating: 5,
      initials: "SM",
      accentColor: "bg-emerald-600",
    },
  ];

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
            {t("landing.testimonials.eyebrow")}
          </p>
          <h2
            id="testimonials-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            {t("landing.testimonials.title")}
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            {t("landing.testimonials.subtitle")}
          </p>
        </div>

        {/* Results metrics strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-14">
          {RESULTS.map(({ icon: Icon, statKey, labelKey, color }) => (
            <div
              key={statKey}
              className={`flex items-center gap-4 p-5 rounded-2xl border ${color}`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-black leading-none mb-0.5">{t(statKey)}</div>
                <div className="text-sm font-medium leading-snug">{t(labelKey)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((testimonial) => (
            <article
              key={testimonial.nameKey}
              className="bg-slate-50 border border-slate-100 p-7 rounded-2xl hover:shadow-md transition-shadow flex flex-col"
            >
              <StarRating rating={testimonial.rating} />
              <blockquote className="text-slate-700 mt-4 mb-6 leading-relaxed flex-1 text-[15px]">
                &ldquo;{t(testimonial.textKey)}&rdquo;
              </blockquote>
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${testimonial.accentColor} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
                >
                  {testimonial.initials}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{t(testimonial.nameKey)}</p>
                  <p className="text-xs text-slate-500">
                    {t(testimonial.roleKey)}, {t(testimonial.companyKey)}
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
