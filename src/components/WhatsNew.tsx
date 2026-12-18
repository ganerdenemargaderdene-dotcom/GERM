'use client';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CURRENT_UPDATE, UPDATES } from '@/content/updates';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import type { Profile } from '@/lib/types';
import { useProfile } from './ProfileProvider';
import { Alert, Spinner } from './ui';

/** Шинэчлэлтийн дараа нэг удаа гарч, "Ойлголоо" дарахад хаагдана (бүх төхөөрөмж дээр) */
export function WhatsNew() {
  const { profile, setProfile } = useProfile();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const unseen = UPDATES.filter((u) => u.version > (profile.seen_update ?? 0));
  if (!unseen.length) return null;

  async function ack() {
    setBusy(true); setErr(null);
    const { data, error } = await getSupabase().from('profiles').update({ seen_update: CURRENT_UPDATE }).eq('id', profile.id).select('*').single();
    setBusy(false);
    if (error) { setErr(mnError(error)); return; }
    setProfile(data as Profile);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="wn-title">
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-2 text-brand"><Sparkles className="h-6 w-6" /><span className="text-xs font-extrabold uppercase tracking-wide">Шинэ зүйлс</span></div>
        {unseen.map((u) => (
          <section key={u.version} className="mt-2">
            <h2 id="wn-title" className="text-2xl font-black">{u.title}</h2>
            <p className="text-xs font-bold text-ink-faint">{u.date}</p>
            <ul className="mt-4 space-y-3">
              {u.points.map((p) => (
                <li key={p.title} className="flex gap-3 rounded-2xl border-2 border-line p-3">
                  <span className="text-2xl leading-none" aria-hidden>{p.icon}</span>
                  <span><span className="block font-black">{p.title}</span><span className="block text-sm text-ink-soft">{p.text}</span></span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {err && <div className="mt-4"><Alert>{err}</Alert></div>}
        <button className="btn-primary mt-5 w-full" onClick={ack} disabled={busy}>{busy ? <Spinner /> : 'Ойлголоо'}</button>
      </div>
    </div>
  );
}
