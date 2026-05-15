"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { useSupabase } from "./useSupabase";
import type { Profile } from "@/types";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const supabase = useSupabase();
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null,
  });

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) return null;
    return data as Profile;
  }, [supabase]);

  useEffect(() => {
    const getSession = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const profile = await fetchProfile(user.id);
        setState({ user, profile, loading: false, error: null });
      } else {
        setState({ user: null, profile: null, loading: false, error: null });
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const profile = await fetchProfile(session.user.id);
        setState({ user: session.user, profile, loading: false, error: null });
      } else if (event === "SIGNED_OUT") {
        setState({ user: null, profile: null, loading: false, error: null });
        router.push("/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, router, fetchProfile]);

  const signIn = async (email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState(prev => ({ ...prev, loading: false, error: error.message }));
      return { error };
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const hasRole = (...roles: string[]) => {
    if (!state.profile) return false;
    return roles.includes(state.profile.role);
  };

  const isSuperAdmin = () => state.profile?.role === "super_admin";
  const isAdmin = () => hasRole("super_admin", "admin");
  const isAccountant = () => hasRole("super_admin", "admin", "accountant");
  const isSupervisor = () => hasRole("super_admin", "admin", "supervisor");

  return {
    ...state,
    signIn,
    signOut,
    hasRole,
    isSuperAdmin,
    isAdmin,
    isAccountant,
    isSupervisor,
    tenantId: state.profile?.tenant_id,
  };
}
