import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export interface EnterpriseInquiryPayload {
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  team_size: string;
  num_sites: string;
  requirements: string;
  estimated_budget?: string;
  preferred_timeline?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: EnterpriseInquiryPayload = await req.json();

    // Validate required fields
    const required: (keyof EnterpriseInquiryPayload)[] = [
      "company_name", "contact_person", "email", "phone",
      "team_size", "num_sites", "requirements",
    ];
    for (const field of required) {
      if (!body[field]?.toString().trim()) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }

    // Store inquiry in Supabase
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    const { error: dbError } = await supabase
      .from("enterprise_inquiries")
      .insert({
        company_name:       body.company_name.trim(),
        contact_person:     body.contact_person.trim(),
        email:              body.email.trim().toLowerCase(),
        phone:              body.phone.trim(),
        team_size:          body.team_size.trim(),
        num_sites:          body.num_sites.trim(),
        requirements:       body.requirements.trim(),
        estimated_budget:   body.estimated_budget?.trim() || null,
        preferred_timeline: body.preferred_timeline?.trim() || null,
        status:             "new",
      });

    if (dbError) {
      console.error("Enterprise inquiry DB error:", dbError);
      return NextResponse.json({ error: "Failed to save inquiry" }, { status: 500 });
    }

    // Send notification email (if RESEND_API_KEY or SMTP is configured)
    await notifyTeam(body);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Enterprise inquiry error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function notifyTeam(data: EnterpriseInquiryPayload) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;

  if (!adminEmail || !resendKey) return; // Skip if not configured

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "noreply@buildcorepro.com",
        to: adminEmail,
        subject: `[Enterprise Inquiry] ${data.company_name}`,
        html: `
          <h2>New Enterprise Inquiry</h2>
          <table cellpadding="8" style="border-collapse:collapse;width:100%">
            <tr><td><strong>Company</strong></td><td>${data.company_name}</td></tr>
            <tr><td><strong>Contact</strong></td><td>${data.contact_person}</td></tr>
            <tr><td><strong>Email</strong></td><td>${data.email}</td></tr>
            <tr><td><strong>Phone</strong></td><td>${data.phone}</td></tr>
            <tr><td><strong>Team Size</strong></td><td>${data.team_size}</td></tr>
            <tr><td><strong>Sites</strong></td><td>${data.num_sites}</td></tr>
            <tr><td><strong>Budget</strong></td><td>${data.estimated_budget || "—"}</td></tr>
            <tr><td><strong>Timeline</strong></td><td>${data.preferred_timeline || "—"}</td></tr>
            <tr><td><strong>Requirements</strong></td><td>${data.requirements}</td></tr>
          </table>
        `,
      }),
    });
  } catch (e) {
    console.error("Email notification failed:", e);
  }
}
