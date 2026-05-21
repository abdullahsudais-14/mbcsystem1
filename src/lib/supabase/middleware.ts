import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // All /login/* sub-paths are auth routes (portal selector + individual login pages)
  const authRoutes = ["/login", "/register", "/forgot-password"];
  const protectedRoutes = [
    "/dashboard", "/employees", "/attendance", "/payroll", "/inventory",
    "/procurement", "/finance", "/projects", "/sites", "/warehouses",
    "/reports", "/settings", "/employee",
  ];
  const superAdminRoutes = ["/superadmin"];

  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));
  const isProtectedRoute = protectedRoutes.some((r) => pathname.startsWith(r));
  const isSuperAdminRoute = superAdminRoutes.some((r) => pathname.startsWith(r));

  // ── Unauthenticated → login, carrying the intended destination ──
  if (!user && (isProtectedRoute || isSuperAdminRoute)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // ── Already logged in → skip the auth pages, go to correct portal ──
  if (user && isAuthRoute) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    const url = request.nextUrl.clone();
    const role = profile?.role;
    if (role === "employee") {
      url.pathname = "/employee";
    } else if (role === "super_admin") {
      url.pathname = "/superadmin/dashboard";
    } else {
      url.pathname = "/dashboard";
    }
    // Drop any query params (portal / redirect hints) when auto-redirecting
    url.search = "";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
