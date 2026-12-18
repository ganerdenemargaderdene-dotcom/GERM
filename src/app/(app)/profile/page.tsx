'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useProfile } from '@/components/ProfileProvider';
import { RankBadge } from '@/components/RankBadge';
import { Alert, PasswordInput, ProgressBar, Spinner, passwordProblem } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { RANKS, STARS_PER_RANK, rankFor, xpForStep } from '@/lib/ranks';
import { liveStreak } from '@/lib/dates';
import { useAsync } from '@/lib/useAsync';
import { LESSONS } from '@/content';
import { lessonState } from '@/content/parts';

export default function ProfilePage() {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const r = rankFor(profile.xp, profile.rank_floor);
  const [name, setName] = useState(profile.display_name);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [msg, setMsg] = useState<{ k: 'ok' | 'bad'; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const stats = useAsync(async () => {
    const sb = getSupabase();
    const [lp, wr] = await Promise.all([
      sb.from('lesson_progress').select('lesson_id,times,best_pct').eq('user_id', profile.id),
      sb.from('writings').select('task_id,passed').eq('user_id', profile.id).limit(2000),
    ]);
    const rows = (lp.data ?? []) as { lesson_id: string; times: number; best_pct: number }[];
    const best = Object.fromEntries(rows.map((x) => [x.lesson_id, x.best_pct]));
    const wrows = (wr.data ?? []) as { task_id: string; passed: boolean }[];
    const written = new Set(wrows.filter((w) => w.passed).map((w) => w.task_id));
    return { sessions: rows.reduce((a, b) => a + b.times, 0), mastered: LESSONS.filter((l) => lessonState(l.id, best, written).complete).length, writings: wrows.length };
  }, [profile.id]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setMsg({ k: 'bad', t: 'Нэр 2+ тэмдэгт байна.' });
    const { data, error } = await getSupabase().from('profiles').update({ display_name: name.trim().slice(0, 40) }).eq('id', profile.id).select('*').single();
    if (error) return setMsg({ k: 'bad', t: mnError(error) });
    setProfile(data); setMsg({ k: 'ok', t: 'Нэр хадгалагдлаа.' });
  }
  async function savePw(e: React.FormEvent) {
    e.preventDefault();
    const p = passwordProblem(pw);
    if (p) return setMsg({ k: 'bad', t: p });
    if (pw !== pw2) return setMsg({ k: 'bad', t: 'Хоёр нууц үг таарахгүй байна.' });
    setBusy(true);
    const { error } = await getSupabase().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg({ k: 'bad', t: mnError(error) + ' (Удаан нэвтэрсэн бол гараад “Нууц үг мартсан”-аар солино уу.)' });
    setPw(''); setPw2(''); setMsg({ k: 'ok', t: 'Нууц үг солигдлоо.' });
  }
  async function logout() {
    await getSupabase().auth.signOut();
    router.replace('/login'); router.refresh();
  }

  return (
    <div>
      <div className="card flex items-center gap-4 border-brand/30 bg-brand-soft/60">
        <RankBadge rankIndex={r.rankIndex} stars={r.stars} size={72} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase tracking-wide text-brand">{r.rank.mn}</div>
          <div className="text-2xl font-black">{r.rank.de} {'★'.repeat(r.stars)}</div>
          <div className="truncate text-sm text-ink-soft">{profile.display_name} · {profile.email}</div>
          <ProgressBar value={r.progress} className="mt-2" />
          <div className="mt-1 text-xs font-bold text-ink-soft">{r.nextAt === null ? 'Хамгийн дээд цол!' : `Дараагийн од хүртэл ${r.nextAt - profile.xp} XP`}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['XP', profile.xp], ['Streak', liveStreak(profile.streak, profile.last_active)], ['Шилдэг streak', profile.best_streak],
          ['Хичээл', stats.data?.sessions ?? '…'], ['Эзэмшсэн бүлэг', stats.data?.mastered ?? '…'], ['Бичвэр', stats.data?.writings ?? '…'],
        ].map(([k, v]) => <div key={k as string} className="card p-4 text-center"><div className="text-2xl font-black">{v}</div><div className="text-xs font-bold text-ink-soft">{k}</div></div>)}
      </div>

      <h2 className="h2 mt-8">Цолны шат</h2>
      <p className="text-sm text-ink-soft">Bundeswehr-ийн цолнуудаас сэдэвлэсэн. Цол бүр 3 одтой.</p>
      <div className="mt-3 grid gap-2">
        {RANKS.map((rk, i) => {
          const at = xpForStep(i * STARS_PER_RANK);
          const cur = i === r.rankIndex;
          const reached = i <= r.rankIndex;
          return (
            <div key={rk.de} className={'flex items-center gap-3 rounded-2xl border-2 p-2.5 ' + (cur ? 'border-brand bg-brand-soft' : 'border-line ' + (reached ? '' : 'opacity-50'))}>
              <RankBadge rankIndex={i} stars={cur ? r.stars : reached ? 3 : 0} size={36} />
              <div className="min-w-0 flex-1"><div className="font-black">{rk.de}</div><div className="text-xs text-ink-soft">{rk.mn}</div></div>
              <div className="text-xs font-black text-ink-soft">{at} XP</div>
            </div>
          );
        })}
      </div>

      <h2 className="h2 mt-8">Тохиргоо</h2>
      {msg && <div className="mt-3"><Alert kind={msg.k}>{msg.t}</Alert></div>}
      <form onSubmit={saveName} className="card mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1"><label className="label" htmlFor="nm">Нэр</label><input id="nm" className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></div>
        <button className="btn-ghost">Хадгалах</button>
      </form>
      <form onSubmit={savePw} className="card mt-3 space-y-3">
        <div className="font-black">Нууц үг солих</div>
        <PasswordInput id="np" value={pw} onChange={setPw} autoComplete="new-password" placeholder="Шинэ нууц үг" />
        <PasswordInput id="np2" value={pw2} onChange={setPw2} autoComplete="new-password" placeholder="Давтах" />
        <button className="btn-ghost" disabled={busy}>{busy ? <Spinner /> : 'Солих'}</button>
      </form>
      <button className="btn-ghost mt-6 w-full text-bad" onClick={logout}><LogOut className="h-5 w-5" /> Гарах</button>
    </div>
  );
}
