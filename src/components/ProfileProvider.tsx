'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';
import { Spinner } from './ui';

type Ctx = { profile: Profile; setProfile: (p: Profile) => void; refresh: () => Promise<void> };
const ProfileCtx = createContext<Ctx | null>(null);

export function useProfile(): Ctx {
  const c = useContext(ProfileCtx);
  if (!c) throw new Error('useProfile must be used inside ProfileProvider');
  return c;
}

export function ProfileProvider({ children, requireOnboarded = true }: { children: React.ReactNode; requireOnboarded?: boolean }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = getSupabase();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { router.replace('/login'); return; }
    // Профайл trigger-ээр үүснэ; маш ховор тохиолдолд хоцорч магадгүй тул 3 удаа оролдоно
    for (let i = 0; i < 3; i++) {
      const { data, error: e } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (e) { setError(e.message); return; }
      if (data) { setProfile(data as Profile); return; }
      await new Promise((r) => setTimeout(r, 800));
    }
    setError('Профайл олдсонгүй. Гараад дахин нэвтэрнэ үү.');
  }, [router]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (profile && requireOnboarded && !profile.onboarded) router.replace('/welcome');
  }, [profile, requireOnboarded, router]);

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-bold text-bad">{error}</p>
        <button className="btn-ghost mt-4" onClick={async () => { await getSupabase().auth.signOut(); router.replace('/login'); }}>Гарах</button>
      </div>
    );
  }
  if (!profile) return <div className="flex min-h-dvh items-center justify-center"><Spinner className="h-8 w-8 text-brand" /></div>;
  if (profile.banned) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="h1">Хаяг түр хаагдсан</h1>
        <p className="mt-2 text-ink-soft">Таны хаягийг админ хаасан байна. Багш / админтай холбогдоно уу.</p>
        <button className="btn-ghost mt-6" onClick={async () => { await getSupabase().auth.signOut(); router.replace('/login'); }}>Гарах</button>
      </div>
    );
  }
  return <ProfileCtx.Provider value={{ profile, setProfile, refresh: load }}>{children}</ProfileCtx.Provider>;
}
