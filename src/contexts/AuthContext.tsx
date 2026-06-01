"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { queryCache } from "@/lib/query-cache";
import type { Profile } from "@/types";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithPhone: (phone: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
  isAccountant: () => boolean;
  isSupervisor: () => boolean;
  tenantId: string | undefined;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // Use the module-level singleton — no re-creation per render
  const supabase = createClient();

  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null,
  });

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchProfile = useCallback(async (userId: string, bustCache = false): Promise<Profile | null> => {
    const cacheKey = `profile:${userId}`;
    if (bustCache) queryCache.invalidate(cacheKey);

    const cached = queryCache.get<Profile>(cacheKey);
    if (cached) return cached;

    const { data } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, tenant_id, is_active, avatar_url, phone, employee_id, last_login_at, updated_at, created_at")
      .eq("id", userId)
      .single();
    if (data) queryCache.set(cacheKey, data as Profile, 120_000); // 2 min TTL
    return data as Profile | null;
  }, [supabase]);

  useEffect(() => {
    // onAuthStateChange fires INITIAL_SESSION immediately, eliminating the
    // separate getUser() call that used to cause a double profile fetch.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mountedRef.current) return;

        if (event === "SIGNED_OUT" || !session?.user) {
          queryCache.clear(); // wipe cached data on sign-out
          setState({ user: null, profile: null, loading: false, error: null });
          if (event === "SIGNED_OUT") router.push("/login");
          return;
        }

        // INITIAL_SESSION: use cache; SIGNED_IN/USER_UPDATED: bust cache
        const bustCache = event === "SIGNED_IN" || event === "USER_UPDATED";
        const profile = await fetchProfile(session.user.id, bustCache);
        if (mountedRef.current) {
          setState({ user: session.user, profile, loading: false, error: null });
        }
      }
    );

    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — listener is registered once on mount

  const signIn = async (email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState(prev => ({ ...prev, loading: false, error: error.message }));
      return { error };
    }
    // onAuthStateChange fires SIGNED_IN and updates state automatically
    return { error: null };
  };

  const signInWithPhone = async (phone: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    // Resolve phone → email via secure DB function
    const { data: email, error: lookupErr } = await supabase.rpc("get_email_by_phone", { p_phone: phone });
    if (lookupErr || !email) {
      const msg = "No account found with this phone number. Contact your administrator.";
      setState(prev => ({ ...prev, loading: false, error: msg }));
      return { error: new Error(msg) };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState(prev => ({ ...prev, loading: false, error: error.message }));
      return { error };
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    // onAuthStateChange will fire SIGNED_OUT and redirect to /login
  };

  const hasRole = (...roles: string[]) => {
    if (!state.profile) return false;
    return roles.includes(state.profile.role);
  };

  const value: AuthContextValue = {
    ...state,
    signIn,
    signInWithPhone,
    signOut,
    hasRole,
    isSuperAdmin: () => state.profile?.role === "super_admin",
    isAdmin:      () => hasRole("super_admin", "admin"),
    isAccountant: () => hasRole("super_admin", "admin", "accountant"),
    isSupervisor: () => hasRole("super_admin", "admin", "supervisor"),
    tenantId: state.profile?.tenant_id ?? undefined,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
