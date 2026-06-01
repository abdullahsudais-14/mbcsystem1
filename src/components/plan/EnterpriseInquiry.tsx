"use client";

import { useState } from "react";
import { Building2, CheckCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import type { EnterpriseInquiryPayload } from "@/app/api/enterprise/inquiry/route";

interface EnterpriseInquiryProps {
  open: boolean;
  onClose: () => void;
}

const EMPTY: EnterpriseInquiryPayload = {
  company_name: "",
  contact_person: "",
  email: "",
  phone: "",
  team_size: "",
  num_sites: "",
  requirements: "",
  estimated_budget: "",
  preferred_timeline: "",
};

const TEAM_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];
const TIMELINES  = ["Immediately", "Within 1 month", "1-3 months", "3-6 months", "6+ months"];
const BUDGETS    = ["< $500/mo", "$500-$1,000/mo", "$1,000-$5,000/mo", "$5,000+/mo", "Discuss with team"];

export function EnterpriseInquiry({ open, onClose }: EnterpriseInquiryProps) {
  const [form, setForm] = useState<EnterpriseInquiryPayload>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof EnterpriseInquiryPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/enterprise/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Submission failed");
      setSubmitted(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setForm(EMPTY);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {submitted ? (
          <SuccessScreen onClose={handleClose} />
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Building2 className="h-5 w-5 text-amber-500" />
                Enterprise Inquiry
              </DialogTitle>
              <p className="text-sm text-slate-500 mt-1">
                Tell us about your company and we&apos;ll reach out within 24 hours with
                a custom quote and implementation plan.
              </p>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-5 mt-2">
              {/* Row 1 */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Company Name *">
                  <Input
                    required
                    value={form.company_name}
                    onChange={set("company_name")}
                    placeholder="Acme Construction Co."
                  />
                </Field>
                <Field label="Contact Person *">
                  <Input
                    required
                    value={form.contact_person}
                    onChange={set("contact_person")}
                    placeholder="Muhammad Naveed"
                  />
                </Field>
              </div>

              {/* Row 2 */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email *">
                  <Input
                    required
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    placeholder="naveed@company.com"
                  />
                </Field>
                <Field label="Phone *">
                  <Input
                    required
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="+253 77 12 34 56"
                  />
                </Field>
              </div>

              {/* Row 3 */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Team Size *">
                  <select
                    required
                    value={form.team_size}
                    onChange={set("team_size")}
                    className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="">Select team size</option>
                    {TEAM_SIZES.map((s) => (
                      <option key={s} value={s}>{s} employees</option>
                    ))}
                  </select>
                </Field>
                <Field label="Number of Sites *">
                  <Input
                    required
                    value={form.num_sites}
                    onChange={set("num_sites")}
                    placeholder="e.g. 5"
                  />
                </Field>
              </div>

              {/* Row 4 */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Estimated Budget">
                  <select
                    value={form.estimated_budget}
                    onChange={set("estimated_budget")}
                    className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="">Select budget range</option>
                    {BUDGETS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Preferred Timeline">
                  <select
                    value={form.preferred_timeline}
                    onChange={set("preferred_timeline")}
                    className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="">Select timeline</option>
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </Field>
              </div>

              {/* Requirements */}
              <Field label="Requirements & Use Case *">
                <textarea
                  required
                  value={form.requirements}
                  onChange={set("requirements")}
                  rows={4}
                  placeholder="Describe your specific requirements, workflows, integrations, or anything else we should know…"
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                />
              </Field>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white gap-2"
                >
                  {submitting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                  ) : (
                    "Submit Inquiry"
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-slate-600">{label}</Label>
      {children}
    </div>
  );
}

function SuccessScreen({ onClose }: { onClose: () => void }) {
  return (
    <div className="text-center py-10 px-6">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="h-10 w-10 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-3">Inquiry Received!</h2>
      <p className="text-slate-600 text-sm leading-relaxed max-w-sm mx-auto mb-8">
        Our enterprise team will contact you shortly to discuss requirements,
        pricing, implementation duration, and onboarding.
      </p>
      <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left max-w-sm mx-auto">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">What happens next?</p>
        <ul className="space-y-2 text-sm text-slate-600">
          {[
            "Our team reviews your requirements",
            "We prepare a custom proposal",
            "Schedule a demo & discovery call",
            "Agree on pricing & implementation plan",
            "Onboarding & go-live support",
          ].map((step, i) => (
            <li key={step} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ul>
      </div>
      <Button onClick={onClose} className="bg-amber-500 hover:bg-amber-600 text-white px-8">
        Done
      </Button>
    </div>
  );
}
