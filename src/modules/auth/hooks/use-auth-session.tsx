import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, hasSupabaseConfig } from '@/src/core/supabase';
import type { Profile } from '@/src/shared/types/domain';
import { getCurrentProfile } from '@/src/modules/auth/services/auth-service';

type AuthState = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = hasSupabaseConfig();

  const refreshProfile = async () => {
    if (!configured) {
      setProfile(null);
      return;
    }
    const res = await getCurrentProfile();
    setProfile(res.data ?? null);
  };

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }
    const supabase = getSupabaseClient();
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession ?? null);
      if (!newSession) {
        setProfile(null);
      } else {
        void getCurrentProfile().then((res) => {
          if (mounted) setProfile(res.data ?? null);
        });
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    if (session?.user && !profile) {
      void refreshProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, configured]);

  const value = useMemo(
    () => ({ session, profile, loading, configured, refreshProfile }),
    [session, profile, loading, configured]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthSession(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthSession deve ser usado dentro de AuthProvider');
  return ctx;
}
