import type { Metadata } from "next";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Features } from "@/components/landing/Features";
import { Pricing } from "@/components/landing/Pricing";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { FAQ_ITEMS } from "@/lib/faq-data";
import { CTA } from "@/components/landing/CTA";
import { Footer } from "@/components/landing/Footer";

/* ─────────────────────────────────────────────────────────────────────
   SEO Metadata
   - Title targets primary + secondary keyword
   - Description is 155 chars, includes value prop + CTA
───────────────────────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title:
    "MBC System — Construction ERP Software | GPS Attendance, Payroll & Project Management",
  description:
    "MBC System is construction ERP built for contractors. GPS attendance, automated payroll for daily/monthly workers, multi-site inventory, project tracking & finance — all in one. Free 14-day trial.",
  keywords: [
    "construction ERP",
    "construction management software",
    "GPS attendance tracking",
    "construction payroll software",
    "site management software",
    "contractor management system",
    "field worker tracking",
    "construction project management",
  ].join(", "),
  openGraph: {
    type: "website",
    title: "MBC System — Construction ERP for Field Teams & Finance",
    description:
      "GPS attendance, automated payroll, multi-site inventory, and real-time project tracking — built specifically for construction companies. Trusted by 500+ contractors. Start free.",
    siteName: "MBC System",
  },
  twitter: {
    card: "summary_large_image",
    title: "MBC System — Construction ERP Software",
    description:
      "GPS attendance, payroll, inventory & project tracking in one platform built for construction. Free 14-day trial — no credit card.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1 },
  },
};

/* ─────────────────────────────────────────────────────────────────────
   Structured Data (JSON-LD)
   Three schemas:
   1. SoftwareApplication  — for Google/Bing product rich results
   2. FAQPage              — for AEO featured snippets & AI answer boxes
   3. Organization         — for entity recognition in GEO
───────────────────────────────────────────────────────────────────── */
const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MBC System",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Construction ERP Software",
  operatingSystem: "Web, iOS, Android",
  description:
    "MBC System is a cloud-based construction ERP software that provides GPS attendance tracking, automated payroll for daily-wage and monthly workers, multi-site inventory management, procurement, project management with BOQ tracking, finance, and real-time field monitoring for construction companies and contractors.",
  offers: [
    {
      "@type": "Offer",
      name: "Free Trial",
      price: "0",
      priceCurrency: "USD",
      description: "14-day free trial with full platform access",
    },
    {
      "@type": "Offer",
      name: "Starter Plan",
      price: "49",
      priceCurrency: "USD",
      billingIncrement: "month",
    },
    {
      "@type": "Offer",
      name: "Professional Plan",
      price: "99",
      priceCurrency: "USD",
      billingIncrement: "month",
    },
    {
      "@type": "Offer",
      name: "Enterprise Plan",
      price: "199",
      priceCurrency: "USD",
      billingIncrement: "month",
    },
  ],
  featureList: [
    "GPS geofencing attendance tracking",
    "Daily wage and monthly payroll automation",
    "Digital payslip generation",
    "Multi-site construction management",
    "Inventory control across warehouses",
    "Purchase order and procurement management",
    "Project management with BOQ tracking",
    "Real-time work progress reporting",
    "Finance and client invoicing",
    "Offline-capable mobile PWA",
    "Field monitor with live GPS",
    "Role-based access for supervisors, accountants, and admins",
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    reviewCount: "127",
    bestRating: "5",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MBC System",
  description:
    "Construction ERP software company providing GPS attendance, payroll, inventory, procurement, and project management solutions for construction companies.",
  url: "https://mbcsystem.com",
  logo: "https://mbcsystem.com/icon-512.png",
  contactPoint: {
    "@type": "ContactPoint",
    email: "support@mbcsystem.com",
    contactType: "customer support",
    availableLanguage: ["English", "Urdu"],
  },
  sameAs: [],
};

/* ─────────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <>
      {/* Structured data — injected into <head> by Next.js */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/*
        Conversion-optimised section order:
        1. Hero       — Above fold: problem + primary CTA + proof stats
        2. HowItWorks — Objection handler: "is it hard to set up?"
        3. Features   — Product depth for high-intent visitors
        4. Pricing    — Decision: which plan?
        5. Testimonials — Social proof to close hesitant visitors
        6. FAQ        — AEO: answers questions AI/Google extract
        7. CTA        — Final close: one button, no distraction
        8. Footer
      */}
      <main className="min-h-screen bg-white" role="main">
        <Navbar />
        <Hero />
        <HowItWorks />
        <Features />
        <Pricing />
        <Testimonials />
        <FAQ />
        <CTA />
        <Footer />
      </main>
    </>
  );
}
