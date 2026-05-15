import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const tenantId = session.metadata?.tenant_id;
      const planId = session.metadata?.plan_id;

      if (tenantId && planId) {
        const planMaxEmployees: Record<string, number> = {
          starter: 25,
          professional: 100,
          enterprise: -1,
        };

        await supabase.from("tenants").update({
          subscription_plan: planId as "trial" | "starter" | "professional" | "enterprise",
          subscription_status: "active",
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
          max_employees: planMaxEmployees[planId] || 25,
          subscription_ends_at: null,
        }).eq("id", tenantId);
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      const status = subscription.status;

      await supabase.from("tenants").update({
        subscription_status: status === "active" ? "active" : status === "past_due" ? "past_due" : "expired",
        subscription_ends_at: status === "canceled" ? new Date(((subscription as unknown as { current_period_end?: number }).current_period_end ?? 0) * 1000).toISOString() : null,
      }).eq("stripe_customer_id", customerId);
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;

      await supabase.from("tenants").update({
        subscription_plan: "trial",
        subscription_status: "cancelled",
        subscription_ends_at: new Date().toISOString(),
      }).eq("stripe_customer_id", customerId);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      if (invoice.customer) {
        await supabase.from("tenants").update({
          subscription_status: "past_due",
        }).eq("stripe_customer_id", invoice.customer as string);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
