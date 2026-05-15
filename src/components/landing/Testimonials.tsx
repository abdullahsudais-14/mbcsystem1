import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Ahmed Khan",
    company: "Khan Construction",
    role: "CEO",
    text: "BuildCore Pro transformed how we manage our 200+ workers across 8 sites. Attendance tracking alone saved us 20% on payroll disputes.",
    rating: 5,
  },
  {
    name: "Raza Brothers",
    company: "Raza Infrastructure",
    role: "Operations Manager",
    text: "The GPS attendance and project budget tracking is exactly what we needed. Our site supervisors love the mobile app.",
    rating: 5,
  },
  {
    name: "Sara Construction",
    company: "Sara Builders Ltd",
    role: "Accountant",
    text: "Finally a system that handles construction-specific payroll — daily wages, overtime, advances. The payslip generation is perfect.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20 px-4 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Trusted by Construction Companies</h2>
          <p className="text-lg text-slate-600">Join hundreds of contractors already using BuildCore Pro</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex gap-1 mb-3">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-slate-600 mb-4 italic">&ldquo;{t.text}&rdquo;</p>
              <div>
                <p className="font-semibold text-slate-900">{t.name}</p>
                <p className="text-sm text-slate-500">{t.role}, {t.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
