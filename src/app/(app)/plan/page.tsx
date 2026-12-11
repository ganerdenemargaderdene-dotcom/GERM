'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CalendarPlus, Play, Plus, Trash2, Wand2 } from 'lucide-react';
import { LESSONS, LESSON_BY_ID, lessonLabel } from '@/content';
import { WRITING } from '@/content/writing';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { useAsync } from '@/lib/useAsync';
import { addDays, daysBetween, mnToday, prettyDate } from '@/lib/dates';
import type { PlanItem } from '@/lib/types';

const GOALS = [30, 50, 100, 200];

/** plan_items.lesson_id: 'L09' (хичээл), 'W09' (бичих), 'REVIEW' (давталт), 'EXAM:L09:L15' (шалгалт) */
function linkFor(p: PlanItem): string | null {
  const id = p.lesson_id;
  if (!id) return null;
  if (id === 'REVIEW') return '/play?mode=review';
  if (id.startsWith('EXAM:')) { const [, f, t] = id.split(':'); return `/play?mode=exam&from=${f}&to=${t}&n=25`; }
  if (id.startsWith('W')) return `/write/${id}`;
  if (LESSON_BY_ID[id]) return `/play?lesson=${id}`;
  return null;
}

export default function Plan() {
  const { profile, setProfile } = useProfile();
  const today = mnToday();
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('plan_items').select('*').eq('user_id', profile.id).order('due', { nullsFirst: false }).order('id').limit(500);
    if (error) throw error;
    return data as PlanItem[];
  }, [profile.id]);
  const items = useMemo(() => q.data ?? [], [q.data]);
  const [err, setErr] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(today);
  const [gen, setGen] = useState(false);

  async function toggle(p: PlanItem) {
    q.setData(items.map((x) => (x.id === p.id ? { ...x, done: !x.done } : x)));
    const { error } = await getSupabase().from('plan_items').update({ done: !p.done }).eq('id', p.id);
    if (error) { setErr(mnError(error)); q.reload(); }
  }
  async function remove(p: PlanItem) {
    q.setData(items.filter((x) => x.id !== p.id));
    const { error } = await getSupabase().from('plan_items').delete().eq('id', p.id);
    if (error) { setErr(mnError(error)); q.reload(); }
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const { error } = await getSupabase().from('plan_items').insert({ title: title.trim().slice(0, 200), due: due || null });
    if (error) return setErr(mnError(error));
    setTitle(''); q.reload();
  }
  async function setGoal(g: number) {
    const { data, error } = await getSupabase().from('profiles').update({ daily_goal: g }).eq('id', profile.id).select('*').single();
    if (error) return setErr(mnError(error));
    setProfile(data);
  }
  async function clearDone() {
    const ids = items.filter((x) => x.done).map((x) => x.id);
    if (!ids.length) return;
    const { error } = await getSupabase().from('plan_items').delete().in('id', ids);
    if (error) return setErr(mnError(error));
    q.reload();
  }

  const groups = useMemo(() => {
    const m = new Map<string, PlanItem[]>();
    items.forEach((p) => { const k = p.due ?? 'none'; m.set(k, [...(m.get(k) ?? []), p]); });
    return Array.from(m.entries());
  }, [items]);
  const doneN = items.filter((x) => x.done).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Төлөвлөгөө</h1><p className="mt-1 text-ink-soft">Өөрөө бич, эсвэл шалгалтын огноогоор автоматаар гарга.</p></div>
        <button className="btn-primary" onClick={() => setGen(true)}><Wand2 className="h-5 w-5" /> Төлөвлөгөө гаргах</button>
      </div>

      <div className="card mt-5">
        <div className="font-black">Өдрийн XP зорилго</div>
        <div className="mt-2 flex flex-wrap gap-2">{GOALS.map((g) => <button key={g} onClick={() => setGoal(g)} className={'chip ' + (profile.daily_goal === g ? 'border-brand bg-brand-soft text-brand' : '')}>{g} XP</button>)}</div>
      </div>

      <form onSubmit={add} className="card mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label htmlFor="pt" className="sr-only">Шинэ ажил</label>
        <input id="pt" className="input" placeholder="Жишээ: L12-ийн үгсийг цээжлэх" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        <label htmlFor="pd" className="sr-only">Огноо</label>
        <input id="pd" type="date" className="input sm:w-44" value={due} onChange={(e) => setDue(e.target.value)} />
        <button className="btn-ghost" disabled={!title.trim()}><Plus className="h-5 w-5" /> Нэмэх</button>
      </form>

      {err && <div className="mt-4"><Alert>{err}</Alert></div>}
      {q.loading && <div className="mt-8 flex justify-center"><Spinner className="text-brand" /></div>}
      {q.error && <div className="mt-4"><Alert>{q.error}</Alert></div>}
      {q.data && items.length === 0 && (
        <div className="mt-8 text-center text-ink-soft"><CalendarPlus className="mx-auto h-10 w-10 text-brand" /><p className="mt-2 font-bold">Төлөвлөгөө хоосон байна. “Төлөвлөгөө гаргах” дээр дарж эхлээрэй.</p></div>
      )}
      {items.length > 0 && (
        <div className="mt-6 flex items-center justify-between text-sm font-bold text-ink-soft">
          <span>{doneN}/{items.length} хийгдсэн</span>
          {doneN > 0 && <button className="text-bad" onClick={clearDone}>Хийгдсэнийг устгах</button>}
        </div>
      )}
      <div className="mt-3 space-y-5">
        {groups.map(([d, list]) => (
          <section key={d}>
            <h2 className={'mb-2 text-sm font-black uppercase tracking-wide ' + (d === today ? 'text-brand' : d !== 'none' && d < today ? 'text-bad' : 'text-ink-soft')}>
              {d === 'none' ? 'Огноогүй' : d === today ? 'Өнөөдөр · ' + prettyDate(d) : prettyDate(d) + (d < today ? ' · хоцорсон' : '')}
            </h2>
            <ul className="space-y-2">
              {list.map((p) => {
                const href = linkFor(p);
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-line p-3">
                    <input type="checkbox" id={'p' + p.id} checked={p.done} onChange={() => toggle(p)} className="h-5 w-5 shrink-0 accent-[#FF6B00]" />
                    <label htmlFor={'p' + p.id} className={'min-w-0 flex-1 font-bold ' + (p.done ? 'text-ink-faint line-through' : '')}>{p.title}</label>
                    {href && !p.done && <Link href={href} className="rounded-full bg-brand p-2 text-white" aria-label="Эхлэх"><Play className="h-4 w-4" /></Link>}
                    <button onClick={() => remove(p)} className="p-1 text-ink-faint hover:text-bad" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {gen && <Generator onClose={() => setGen(false)} onDone={() => { setGen(false); q.reload(); }} />}
    </div>
  );
}

function Generator({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const today = mnToday();
  const [from, setFrom] = useState('L01');
  const [to, setTo] = useState('L12');
  const [end, setEnd] = useState(addDays(today, 14));
  const [writing, setWriting] = useState(true);
  const [review, setReview] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const rows = useMemo(() => {
    const fi = LESSONS.findIndex((l) => l.id === from);
    const ti = LESSONS.findIndex((l) => l.id === to);
    if (fi < 0 || ti < fi) return [];
    const range = LESSONS.slice(fi, ti + 1);
    const days = Math.max(1, daysBetween(today, end));
    const out: { title: string; due: string; lesson_id: string }[] = [];
    // Сүүлийн өдрийг шалгалтын давтлагад үлдээнэ
    const studyDays = Math.max(1, days - 1);
    range.forEach((l, k) => {
      const day = Math.min(studyDays - 1, Math.floor((k * studyDays) / range.length));
      const d = addDays(today, day);
      out.push({ title: `${lessonLabel(l)} · ${l.title} — хичээл`, due: d, lesson_id: l.id });
      const w = WRITING.find((x) => x.lesson === l.id);
      if (writing && w) out.push({ title: `${w.title} — бичих`, due: d, lesson_id: w.id });
    });
    if (review) for (let d = 2; d < studyDays; d += 3) out.push({ title: 'Алдааны давталт (12 асуулт)', due: addDays(today, d), lesson_id: 'REVIEW' });
    out.push({ title: `Шалгалтын симуляц ${lessonLabel(range[0])}–${lessonLabel(range[range.length - 1])}`, due: addDays(today, days - 1 >= 0 ? Math.max(0, days - 1) : 0), lesson_id: `EXAM:${range[0].id}:${range[range.length - 1].id}` });
    return out.sort((a, b) => a.due.localeCompare(b.due));
  }, [from, to, end, writing, review, today]);

  async function create() {
    if (!rows.length) return;
    setBusy(true); setErr(null);
    const { error } = await getSupabase().from('plan_items').insert(rows);
    if (error) { setErr(mnError(error)); setBusy(false); return; }
    onDone();
  }

  const invalid = !rows.length || end <= today;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={onClose}>
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Төлөвлөгөө гаргах">
        <h2 className="text-xl font-black">Төлөвлөгөө гаргах</h2>
        <p className="mt-1 text-sm text-ink-soft">Бүлгүүдийг өдрүүдэд жигд хуваарилж, давталт ба шалгалтын симуляц нэмнэ.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><label className="label" htmlFor="gf">Эхлэх бүлэг</label><select id="gf" className="input" value={from} onChange={(e) => setFrom(e.target.value)}>{LESSONS.map((l) => <option key={l.id} value={l.id}>{lessonLabel(l)} · {l.title}</option>)}</select></div>
          <div><label className="label" htmlFor="gt">Дуусах бүлэг</label><select id="gt" className="input" value={to} onChange={(e) => setTo(e.target.value)}>{LESSONS.map((l) => <option key={l.id} value={l.id}>{lessonLabel(l)} · {l.title}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="ge">Шалгалт / дуусах огноо</label><input id="ge" type="date" className="input" min={addDays(today, 1)} value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold">
          <label className="flex items-center gap-2"><input type="checkbox" checked={writing} onChange={(e) => setWriting(e.target.checked)} className="h-4 w-4 accent-[#FF6B00]" /> Бичих даалгавар</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={review} onChange={(e) => setReview(e.target.checked)} className="h-4 w-4 accent-[#FF6B00]" /> 3 өдөр тутам давталт</label>
        </div>
        <div className="mt-4 max-h-56 overflow-y-auto rounded-2xl bg-brand-soft/50 p-3 text-sm">
          {invalid ? <p className="font-bold text-bad">Бүлгийн дараалал эсвэл огноо буруу байна.</p> :
            rows.map((r, k) => <div key={k} className="flex gap-2 py-0.5"><span className="w-20 shrink-0 font-black text-brand-ink">{prettyDate(r.due)}</span><span className="min-w-0 truncate">{r.title}</span></div>)}
        </div>
        {err && <div className="mt-3"><Alert>{err}</Alert></div>}
        <div className="mt-4 flex gap-3">
          <button className="btn-ghost" onClick={onClose}>Болих</button>
          <button className="btn-primary flex-1" disabled={invalid || busy} onClick={create}>{busy ? <Spinner /> : `${rows.length} ажил нэмэх`}</button>
        </div>
      </div>
    </div>
  );
}
