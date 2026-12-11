'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Check, Clock, Globe2, GraduationCap, Star, X } from 'lucide-react';
import { LESSONS, MODULES, lessonLabel } from '@/content';
import type { Lesson } from '@/content/types';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { useAsync } from '@/lib/useAsync';
import type { LessonProgress, PlanItem } from '@/lib/types';
import { mnToday, prettyDate } from '@/lib/dates';

const OFFSETS = ['ml-0', 'ml-[18%]', 'ml-[32%]', 'ml-[18%]'];

export default function Learn() {
  const { profile } = useProfile();
  const [open, setOpen] = useState<Lesson | null>(null);
  const [book, setBook] = useState<'A1.1' | 'A1.2'>('A1.1');

  const prog = useAsync(async () => {
    const sb = getSupabase();
    const [lp, plan] = await Promise.all([
      sb.from('lesson_progress').select('lesson_id,best_pct,times').eq('user_id', profile.id),
      sb.from('plan_items').select('*').eq('done', false).lte('due', mnToday()).order('due').limit(5),
    ]);
    if (lp.error) throw lp.error;
    return { lp: Object.fromEntries((lp.data as LessonProgress[]).map((x) => [x.lesson_id, x])), plan: (plan.data ?? []) as PlanItem[] };
  }, [profile.id]);

  const map = useMemo<Record<string, LessonProgress>>(() => prog.data?.lp ?? {}, [prog.data]);
  const next = useMemo(() => LESSONS.find((l) => (map[l.id]?.best_pct ?? 0) < 80) ?? LESSONS[LESSONS.length - 1], [map]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href={`/play?lesson=${next.id}`} className="card flex items-center gap-3 border-brand bg-brand text-white shadow-brand transition active:translate-y-1 active:shadow-none sm:col-span-3">
          <GraduationCap className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wide opacity-90">Дараагийн хичээл</div>
            <div className="truncate text-lg font-black">{lessonLabel(next)} · {next.title}</div>
          </div>
        </Link>
        <Link href="/play?mode=time" className="card flex items-center gap-3 py-4 hover:bg-brand-soft"><Clock className="h-7 w-7 text-brand" /><div><div className="font-black">Цаг & тоо</div><div className="text-xs text-ink-soft">halb neun, 1200 …</div></div></Link>
        <Link href="/germany" className="card flex items-center gap-3 py-4 hover:bg-brand-soft"><Globe2 className="h-7 w-7 text-brand" /><div><div className="font-black">Герман улс</div><div className="text-xs text-ink-soft">Асуулт, хариулт</div></div></Link>
        <Link href="/exam" className="card flex items-center gap-3 py-4 hover:bg-brand-soft"><Star className="h-7 w-7 text-brand" /><div><div className="font-black">Шалгалт</div><div className="text-xs text-ink-soft">Хугацаатай тест</div></div></Link>
      </div>

      {prog.data && prog.data.plan.length > 0 && (
        <div className="card mt-4">
          <div className="flex items-center justify-between"><h2 className="h2">Өнөөдрийн төлөвлөгөө</h2><Link href="/plan" className="text-sm font-black text-brand">Бүгд</Link></div>
          <ul className="mt-2 space-y-1.5">
            {prog.data.plan.map((p) => (
              <li key={p.id} className="flex items-center gap-2 text-sm font-bold"><span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
                <span className="min-w-0 flex-1 truncate">{p.title}</span>{p.due && p.due < mnToday() && <span className="text-xs text-bad">{prettyDate(p.due)}</span>}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex rounded-2xl border-2 border-line p-1" role="tablist">
        {(['A1.1', 'A1.2'] as const).map((b) => (
          <button key={b} role="tab" aria-selected={book === b} onClick={() => setBook(b)} className={'flex-1 rounded-xl py-2 font-black transition ' + (book === b ? 'bg-brand text-white' : 'text-ink-soft')}>{b}</button>
        ))}
      </div>

      {prog.loading && <div className="mt-8 flex justify-center"><Spinner className="text-brand" /></div>}
      {prog.error && <div className="mt-4"><Alert>{prog.error} <button className="underline" onClick={prog.reload}>Дахин</button></Alert></div>}

      {MODULES.filter((m) => m.book === book).map((m) => {
        const ls = LESSONS.filter((l) => l.book === m.book && l.module === m.module);
        return (
          <section key={m.module} className="mt-8">
            <div className="rounded-2xl bg-brand-soft px-4 py-3 font-black text-brand-ink">{m.title}</div>
            <div className="mt-5 flex flex-col gap-5">
              {ls.map((l, i) => {
                const p = map[l.id];
                const pct = p?.best_pct ?? 0;
                const isNext = l.id === next.id;
                return (
                  <button key={l.id} onClick={() => setOpen(l)} className={'flex w-fit max-w-full items-center gap-4 text-left ' + OFFSETS[i % 4]}>
                    <span className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#FF6B00 ${pct * 3.6}deg, #EFE4DA 0)` }}>
                      <span className={'grid h-[62px] w-[62px] place-items-center rounded-full text-lg font-black shadow-[0_5px_0_0_rgba(0,0,0,0.18)] ' +
                        (pct >= 80 ? 'bg-amber-400 text-amber-950' : isNext ? 'bg-brand text-white' : 'bg-white text-ink ring-2 ring-line')}>
                        {pct >= 80 ? <Check className="h-7 w-7" strokeWidth={3} /> : lessonLabel(l)}
                      </span>
                      {isNext && <span className="absolute -top-3 rounded-full bg-ink px-2 py-0.5 text-[10px] font-black uppercase text-white">Эхлэх</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-black leading-tight">{l.title}</span>
                      <span className="block text-sm text-ink-soft">{l.topic}{p ? ` · ${pct}%` : ''}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {open && <LessonSheet lesson={open} pct={map[open.id]?.best_pct ?? 0} onClose={() => setOpen(null)} />}
    </div>
  );
}

function LessonSheet({ lesson, pct, onClose }: { lesson: Lesson; pct: number; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={onClose}>
      <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={lesson.title}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-brand">{lesson.book} · {lessonLabel(lesson)}</div>
            <h2 className="text-xl font-black">{lesson.title}</h2>
            <p className="text-sm text-ink-soft">{lesson.topic} · {lesson.items.length} асуулт · шилдэг {pct}%</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-line p-2" aria-label="Хаах"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">{lesson.grammar.map((g) => <span key={g} className="chip text-xs">{g}</span>)}</div>
        {/* Агуулгын HTML нь зөвхөн манай кодонд бичигдсэн (хэрэглэгчийн оруулсан өгөгдөл биш) */}
        <div className="tip mt-4 rounded-2xl bg-brand-soft/50 p-4" dangerouslySetInnerHTML={{ __html: lesson.tip }} />
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Link href={`/play?lesson=${lesson.id}`} className="btn-primary">Хичээл эхлэх · 12</Link>
          <Link href={`/write?lesson=${lesson.id}`} className="btn-ghost">Бичих даалгавар</Link>
        </div>
      </div>
    </div>
  );
}
