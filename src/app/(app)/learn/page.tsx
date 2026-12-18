'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BookA, Check, Clock, Globe2, GraduationCap, Hammer, Lock, PenLine, Puzzle, RotateCcw, Star, Trophy, X } from 'lucide-react';
import { LESSONS, MODULES, lessonLabel } from '@/content';
import type { Lesson } from '@/content/types';
import { PASS_PCT, lessonState, partHref, partUnlocked, type LessonState, type PartKind } from '@/content/parts';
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
    const [lp, plan, wr] = await Promise.all([
      sb.from('lesson_progress').select('lesson_id,best_pct,times').eq('user_id', profile.id),
      sb.from('plan_items').select('*').eq('done', false).lte('due', mnToday()).order('due').limit(5),
      sb.from('writings').select('task_id').eq('user_id', profile.id).eq('passed', true).limit(2000),
    ]);
    if (lp.error) throw lp.error;
    if (wr.error) throw wr.error;
    return {
      best: Object.fromEntries((lp.data as LessonProgress[]).map((x) => [x.lesson_id, x.best_pct])) as Record<string, number>,
      written: new Set((wr.data ?? []).map((r: { task_id: string }) => r.task_id)),
      plan: (plan.data ?? []) as PlanItem[],
    };
  }, [profile.id]);

  const states = useMemo<Record<string, LessonState>>(() => {
    const best = prog.data?.best ?? {};
    const written = prog.data?.written ?? new Set<string>();
    return Object.fromEntries(LESSONS.map((l) => [l.id, lessonState(l.id, best, written)]));
  }, [prog.data]);
  const next = useMemo(() => LESSONS.find((l) => !states[l.id]?.complete) ?? LESSONS[LESSONS.length - 1], [states]);
  const nextPart = states[next.id]?.next ?? null;
  const writtenN = prog.data?.written.size ?? 0;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href={nextPart ? partHref(nextPart) : `/play?lesson=${next.id}`} className="card flex items-center gap-3 border-brand bg-brand text-white shadow-brand transition active:translate-y-1 active:shadow-none sm:col-span-3">
          <GraduationCap className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wide opacity-90">Дараагийн алхам</div>
            <div className="truncate text-lg font-black">{lessonLabel(next)} · {nextPart ? nextPart.title : next.title}</div>
            <div className="truncate text-xs font-bold opacity-90">{next.title}</div>
          </div>
        </Link>
        <Link href="/write" className="card flex items-center gap-3 py-4 hover:bg-brand-soft sm:col-span-3"><PenLine className="h-7 w-7 shrink-0 text-brand" />
          <div className="min-w-0 flex-1"><div className="font-black">Бичих даалгавар · {writtenN}/24</div><div className="text-xs text-ink-soft">Бүлэг бүрийг дуусгахад бичих даалгавар заавал хийнэ</div></div></Link>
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
                const st = states[l.id];
                const pct = st ? Math.round((st.done / st.total) * 100) : 0;
                const complete = !!st?.complete;
                const isNext = l.id === next.id;
                return (
                  <button key={l.id} onClick={() => setOpen(l)} className={'flex w-fit max-w-full items-center gap-4 text-left ' + OFFSETS[i % 4]}>
                    <span className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#FF6B00 ${pct * 3.6}deg, #EFE4DA 0)` }}>
                      <span className={'grid h-[62px] w-[62px] place-items-center rounded-full text-lg font-black shadow-[0_5px_0_0_rgba(0,0,0,0.18)] ' +
                        (complete ? 'bg-amber-400 text-amber-950' : isNext ? 'bg-brand text-white' : 'bg-white text-ink ring-2 ring-line')}>
                        {complete ? <Check className="h-7 w-7" strokeWidth={3} /> : lessonLabel(l)}
                      </span>
                      {isNext && <span className="absolute -top-3 rounded-full bg-ink px-2 py-0.5 text-[10px] font-black uppercase text-white">Эхлэх</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-black leading-tight">{l.title}</span>
                      <span className="block text-sm text-ink-soft">{l.topic}{st && st.done > 0 ? ` · ${st.done}/${st.total} хэсэг` : ''}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {open && states[open.id] && <LessonSheet lesson={open} st={states[open.id]} best={prog.data?.best ?? {}} onClose={() => setOpen(null)} />}
    </div>
  );
}

const PART_ICON: Record<PartKind, typeof BookA> = { words: BookA, grammar: Puzzle, build: Hammer, test: Trophy, write: PenLine };

function LessonSheet({ lesson, st, best, onClose }: { lesson: Lesson; st: LessonState; best: Record<string, number>; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={onClose}>
      <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={lesson.title}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-brand">{lesson.book} · {lessonLabel(lesson)}</div>
            <h2 className="text-xl font-black">{lesson.title}</h2>
            <p className="text-sm text-ink-soft">{lesson.topic} · {st.done}/{st.total} хэсэг дууссан</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-line p-2" aria-label="Хаах"><X className="h-5 w-5" /></button>
        </div>

        <ol className="mt-4 space-y-2">
          {st.parts.map((p, i) => {
            const Icon = PART_ICON[p.kind];
            const passed = st.passed[i];
            const open = partUnlocked(st, i);
            const b = best[p.id];
            const sub = p.kind === 'write' ? (passed ? 'Бичсэн' : 'Заавал · +40 XP') : p.kind === 'test' ? `Бичиж хариулна · хугацаатай · ${PASS_PCT}%` : `${p.items.length} асуулт · ${PASS_PCT}%`;
            const body = (
              <>
                <span className={'grid h-10 w-10 shrink-0 place-items-center rounded-full ' + (passed ? 'bg-amber-400 text-amber-950' : open ? 'bg-brand text-white' : 'bg-line text-ink-faint')}>
                  {passed ? <Check className="h-5 w-5" strokeWidth={3} /> : open ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black">{i + 1}. {p.title}</span>
                  <span className="block text-xs font-bold text-ink-soft">{sub}{b !== undefined && p.kind !== 'write' ? ` · шилдэг ${b}%` : ''}</span>
                </span>
              </>
            );
            return (
              <li key={p.id}>
                {open ? <Link href={partHref(p)} className={'flex items-center gap-3 rounded-2xl border-2 p-3 transition hover:bg-brand-soft ' + (!passed ? 'border-brand' : 'border-line')}>{body}</Link>
                  : <div className="flex items-center gap-3 rounded-2xl border-2 border-line p-3 opacity-60" title="Өмнөх хэсгийг эхлээд дуусга">{body}</div>}
              </li>
            );
          })}
        </ol>

        <div className="mt-3 flex flex-wrap gap-1.5">{lesson.grammar.map((g) => <span key={g} className="chip text-xs">{g}</span>)}</div>
        {/* Агуулгын HTML нь зөвхөн манай кодонд бичигдсэн (хэрэглэгчийн оруулсан өгөгдөл биш) */}
        <div className="tip mt-4 rounded-2xl bg-brand-soft/50 p-4" dangerouslySetInnerHTML={{ __html: lesson.tip }} />
        <Link href={`/play?lesson=${lesson.id}`} className="btn-ghost mt-4 w-full"><RotateCcw className="h-4 w-4" /> Бүлгийн холимог давтлага</Link>
      </div>
    </div>
  );
}
