/**
 * API route guards — wrap any Next.js route handler with plan/auth enforcement.
 *
 * Usage:
 *   export const POST = withAuth(withPlanGuard("starter", handler));
 *   export const GET  = withAuth(handler);
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { hasFeatureAccess, meetsOrExceedsPlan } from "@/lib/permissions";
import type { Feature } from "@/lib/permissions";
import type { SubscriptionPlan } from "@/types";

type RouteHandler = (
  req: NextRequest,
  ctx: { params: Record<string, string> }
) => Promise<NextResponse> | NextResponse;

function makeSupabaseServer(req: NextRequest) {
  const headers = new Headers(req.headers);
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => headers.append("Set-Cookie", `${name}=${value}`));
        },
      },
    }
  );
}

/** Fetch the caller's tenant plan from Supabase (server-side) */
async function getUserPlan(req: NextRequest): Promise<SubscriptionPlan | null> {
  const supabase = makeSupabaseServer(req);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id")
    .eq("id", user.id)
    .single();

  if (!profile?.tenant_id) return null;

  const { data: tenant } = await supabase
    .from("tenants")
    .select("subscription_plan")
    .eq("id", profile.tenant_id)
    .single();

  return (tenant?.subscription_plan as SubscriptionPlan) ?? "trial";
}

/** Require authentication — returns 401 if not logged in */
export function withAuth(handler: RouteHandler): RouteHandler {
  return async (req, ctx) => {
    const supabase = makeSupabaseServer(req);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return handler(req, ctx);
  };
}

/** Require a minimum plan — returns 403 with upgrade info if plan is insufficient */
export function withPlanGuard(
  required: SubscriptionPlan | Feature,
  handler: RouteHandler,
  mode: "plan" | "feature" = "plan"
): RouteHandler {
  return async (req, ctx) => {
    const plan = await getUserPlan(req);

    if (!plan) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allowed =
      mode === "feature"
        ? hasFeatureAccess(plan, required as Feature)
        : meetsOrExceedsPlan(plan, required as SubscriptionPlan);

    if (!allowed) {
      return NextResponse.json(
        {
          error: "Upgrade required",
          currentPlan: plan,
          requiredPlan: required,
        },
        { status: 403 }
      );
    }

    return handler(req, ctx);
  };
}

/** Convenience: auth + plan check combined */
export function withAuthAndPlan(
  required: SubscriptionPlan,
  handler: RouteHandler
): RouteHandler {
  return withAuth(withPlanGuard(required, handler));
}
