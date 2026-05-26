import { NextRequest, NextResponse } from "next/server";
import { getStripe, PLANS } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import type { SubscriptionPlan } from "@/types";

/**
 * Payments are only active when PAYMENTS_ENABLED=true AND all Stripe keys are present.
 * Default is false — upgrades apply instantly without payment (test/demo mode).
 */
const PAYMENTS_ENABLED = process.env.PAYMENTS_ENABLED === "true";

const STRIPE_READY =
  PAYMENTS_ENABLED &&
  !!process.env.STRIPE_SECRET_KEY &&
  !process.env.STRIPE_SECRET_KEY.includes("your-stripe") &&
  !!process.env.STRIPE_PRICE_STARTER_MONTHLY &&
  !!process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { planId, billing = "monthly" } = await request.json();

    // Dev-only: reset back to trial for testing
    if (planId === "reset_trial" && !STRIPE_READY) {
      const { data: resetProfile } = await supabase
        .from("profiles")
        .select("tenant_id")
        .eq("id", user.id)
        .single();
      if (resetProfile?.tenant_id) {
        await supabase
          .from("tenants")
          .update({
            subscription_plan: "trial",
            subscription_status: "active",
            max_employees: 5,
          })
          .eq("id", resetProfile.tenant_id);
      }
      return NextResponse.json({ devMode: true, plan: "trial" });
    }

    if (!planId || planId === "trial" || planId === "enterprise") {
      return NextResponse.json({ error: "Invalid plan selected" }, { status: 400 });
    }

    const plan = PLANS[planId as keyof typeof PLANS];
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 400 });
    }

    // Fetch profile + tenant
    const { data: profile } = await supabase
      .from("profiles")
      .select("tenant_id, email, full_name")
      .eq("id", user.id)
      .single();

    if (!profile?.tenant_id) {
      return NextResponse.json({ error: "No tenant found" }, { status: 400 });
    }

    // ─── DEV / TEST MODE ──────────────────────────────────────────────────────
    // When Stripe is not configured, directly update the plan in the database
    // so developers can test all plan features without a real payment flow.
    if (!STRIPE_READY) {
      const maxEmployees = plan.max_employees;

      const { error: updateError } = await supabase
        .from("tenants")
        .update({
          subscription_plan: planId as SubscriptionPlan,
          subscription_status: "active",
          max_employees: maxEmployees,
        })
        .eq("id", profile.tenant_id);

      if (updateError) {
        return NextResponse.json(
          { error: "Failed to activate plan: " + updateError.message },
          { status: 500 }
        );
      }

      return NextResponse.json({ devMode: true, plan: planId });
    }

    // ─── PRODUCTION: Stripe checkout ──────────────────────────────────────────
    const { data: tenant } = await supabase
      .from("tenants")
      .select("stripe_customer_id, name")
      .eq("id", profile.tenant_id)
      .single();

    const stripe = getStripe();
    let customerId = tenant?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        name: tenant?.name || profile.full_name,
        metadata: { tenant_id: profile.tenant_id },
      });
      customerId = customer.id;

      await supabase
        .from("tenants")
        .update({ stripe_customer_id: customerId })
        .eq("id", profile.tenant_id);
    }

    const priceId =
      billing === "yearly"
        ? (plan as Record<string, unknown>).stripe_price_id_yearly as string | undefined
        : (plan as Record<string, unknown>).stripe_price_id_monthly as string | undefined;

    if (!priceId) {
      return NextResponse.json(
        { error: "Stripe price ID not configured for this plan." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?tab=billing&success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?tab=billing`,
      metadata: { tenant_id: profile.tenant_id, plan_id: planId },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
