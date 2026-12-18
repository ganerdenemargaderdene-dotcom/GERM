'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Volume2, X } from 'lucide-react';
import type { Item } from '@/content/types';
import { LESSON_BY_ID, lessonLabel } from '@/content';
import { numOk, words } from '@/content/numbers';
import { cap, norm, shuffle, speak } from '@/lib/text';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { rankFor } from '@/lib/ranks';
import type { Profile } from '@/lib/types';
import { useProfile } from './ProfileProvider';
import { RankBadge } from './RankBadge';
import { Alert, Spinner } from './ui';

type Props = {
  title: string;
  items: Item[];
  lessonId?: string;
  exam?: { seconds: number };
  tip?: string;
  /** Давах босго (%). Өгвөл төгсгөлд тэнцсэн / тэнцээгүйг харуулна */
  goal?: number;
  /** Дууссаны дараа "Дараагийн хэсэг" товч */
  nextHref?: string;
  restart: () => void;
};

type Tile = { w: string; i: number };
type Answer = { item: Item; ok: boolean };

const KIND: Record<Item['t'], string> = {
  mc: 'Зөв хариултыг сонго', fill: 'Нөхөж бич', order: 'Өгүүлбэр бүтээ', art: 'der, das эсвэл die?', match: 'Хосыг ол', num: 'Тоог үгээр бич',
};
const PRAISE = ['Зөв!', 'Гоё!', 'Яг зөв!', 'Сайн байна!', 'Super!', 'Toll!'];
const UML = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

export function rightText(it: Item): string {
  switch (it.t) {
    case 'mc': return it.o[it.a];
    case 'art': return it.art + ' ' + it.w + (it.pl && it.pl !== '–' ? ' · Pl. ' + it.pl : '');
    case 'fill': {
      if (it.a.length === 1) return it.a[0].join(' / ');
      let k = 0;
      return it.q.replace(/___/g, () => it.a[k++][0]);
    }
    case 'num': return words(it.n);
    case 'order': return cap(it.a[0]) + it.end;
    case 'match': return it.pairs.map((p) => p.join(' = ')).join(' · ');
  }
}
export function questionText(it: Item): string {
  switch (it.t) {
    case 'art': return it.w + ' (' + it.mn + ')';
    case 'order': return it.w.join(' / ');
    case 'match': return it.q ?? 'Хос олох';
    default: return it.q;
  }
}

export function Player({ title, items, lessonId, exam, tip, goal, nextHref, restart }: Props) {
  const { profile, setProfile } = useProfile();
  const startProfile = useRef<Profile>(profile);
  const [queue, setQueue] = useState<Item[]>(items);
  const [done, setDone] = useState(0);
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState<'ask' | 'shown'>('ask');
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [combo, setCombo] = useState(0);
  const [xpLocal, setXpLocal] = useState(0);
  const firstWrong = useRef(new Set<string>());
  const answers = useRef(new Map<string, Answer>());
  const [mistakes, setMistakes] = useState<Item[]>([]);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);
  const [showTip, setShowTip] = useState(false);
  const [left, setLeft] = useState(exam?.seconds ?? 0);
  const t0 = useRef(Date.now());

  // per-item UI state
  const [sel, setSel] = useState<number | string | null>(null);
  const [vals, setVals] = useState<string[]>([]);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [line, setLine] = useState<Tile[]>([]);
  const [mL, setML] = useState<{ s: string; i: number }[]>([]);
  const [mR, setMR] = useState<{ s: string; i: number }[]>([]);
  const [mSel, setMSel] = useState<number | null>(null);
  const [mDone, setMDone] = useState<number[]>([]);
  const [mBad, setMBad] = useState(0);
  const [mFlash, setMFlash] = useState<number | null>(null);
  const lastInput = useRef<HTMLInputElement | null>(null);

  const queueRef = useRef<Item[]>(items);
  queueRef.current = queue;
  const cur = queue[0];
  const total = items.length;

  // reset per item
  useEffect(() => {
    if (!cur) return;
    setState('ask'); setSel(null); setLastOk(null);
    if (cur.t === 'fill') setVals(cur.a.map(() => ''));
    if (cur.t === 'num') setVals(['']);
    if (cur.t === 'order') { setTiles(shuffle(cur.w.map((w, i) => ({ w, i })))); setLine([]); }
    if (cur.t === 'match') {
      setML(shuffle(cur.pairs.map((p, i) => ({ s: p[0], i })))); setMR(shuffle(cur.pairs.map((p, i) => ({ s: p[1], i }))));
      setMSel(null); setMDone([]); setMBad(0);
    }
  }, [cur, turn]);

  // exam timer
  useEffect(() => {
    if (!exam || finished) return;
    const end = t0.current + exam.seconds * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) { clearInterval(id); setFinished(true); }
    }, 500);
    return () => clearInterval(id);
  }, [exam, finished]);

  const ready = useMemo(() => {
    if (!cur) return false;
    switch (cur.t) {
      case 'mc': case 'art': return sel !== null;
      case 'fill': case 'num': return vals.length > 0 && vals.every((v) => v.trim() !== '');
      case 'order': return line.length === tiles.length && tiles.length > 0;
      case 'match': return mDone.length === cur.pairs.length;
    }
  }, [cur, sel, vals, line, tiles, mDone]);

  function isRight(it: Item): boolean {
    switch (it.t) {
      case 'mc': return sel === it.a;
      case 'art': return sel === it.art;
      case 'match': return mBad === 0;
      case 'num': return numOk(vals[0] ?? '', it.n);
      case 'fill': return it.a.every((alts, k) => {
        const v = norm(vals[k] ?? '').replace(/^es ist /, '');
        return alts.some((a) => norm(a) === v);
      });
      case 'order': {
        const v = norm(line.map((t) => t.w).join(' '));
        return it.a.some((a) => norm(a) === v);
      }
    }
  }

  const check = useCallback(() => {
    if (!cur || state !== 'ask') return;
    const ok = isRight(cur);
    const first = !firstWrong.current.has(cur.id);
    if (exam) {
      answers.current.set(cur.id, { item: cur, ok });
      if (!ok) setMistakes((m) => [...m, cur]);
      setDone((d) => d + 1);
      setQueue((q) => q.slice(1));
      setTurn((t) => t + 1);
      return;
    }
    setLastOk(ok);
    setState('shown');
    if (ok) {
      const c = combo + 1;
      setCombo(c);
      if (first) setXpLocal((x) => x + 10);
      if (!answers.current.has(cur.id)) answers.current.set(cur.id, { item: cur, ok: first });
    } else {
      setCombo(0);
      if (first) { firstWrong.current.add(cur.id); setMistakes((m) => [...m, cur]); answers.current.set(cur.id, { item: cur, ok: false }); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, state, exam, combo, sel, vals, line, mBad]);

  const advance = useCallback(() => {
    if (!cur) return;
    if (lastOk) { setDone((d) => d + 1); setQueue((q) => q.slice(1)); }
    else setQueue((q) => [...q.slice(1), q[0]]);
    setTurn((t) => t + 1);
  }, [cur, lastOk]);

  useEffect(() => { if (!finished && queue.length === 0 && total > 0) setFinished(true); }, [queue.length, finished, total]);

  // keyboard
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (cur?.t === 'mc' && state === 'ask' && /^[1-4]$/.test(e.key) && tag !== 'INPUT') {
        const n = Number(e.key) - 1;
        if (n < cur.o.length) setSel(n);
      }
      if (e.key === 'Enter' && tag !== 'BUTTON') {
        if (state === 'ask' && ready) { e.preventDefault(); check(); }
        else if (state === 'shown') { e.preventDefault(); advance(); }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cur, state, ready, check, advance]);

  // save on finish
  const saved = useRef(false);
  const save = useCallback(async () => {
    if (saved.current) return;
    setSaving(true); setSaveErr(null);
    const results = Array.from(answers.current.values()).filter((a) => !a.item.id.startsWith('gen-')).map((a) => ({ id: a.item.id, ok: a.ok, first: true }));
    // Цагийн дасгал (gen-) явцад хадгалагдахгүй, зөвхөн XP-д тооцогдоно
    Array.from(answers.current.values()).filter((a) => a.item.id.startsWith('gen-')).forEach((a, k) => results.push({ id: 'gen-' + k, ok: a.ok, first: true }));
    // Шалгалтын хугацаа дуусахад хариулаагүй асуулт буруу тооцогдоно
    if (exam) queueRef.current.filter((it) => !answers.current.has(it.id)).forEach((it) => results.push({ id: it.id.startsWith('gen-') ? 'gen-x' + results.length : it.id, ok: false, first: true }));
    const { data, error } = await getSupabase().rpc('record_session', { p_lesson: lessonId ?? null, p_results: results });
    if (error) { setSaveErr(mnError(error)); setSaving(false); return; }
    saved.current = true;
    setProfile(data as Profile);
    setSaving(false);
  }, [lessonId, setProfile, exam]);
  useEffect(() => { if (finished) save(); }, [finished, save]);

  if (finished) {
    const ans = Array.from(answers.current.values());
    const okN = exam ? ans.filter((a) => a.ok).length : total - mistakes.length;
    const pct = Math.round((okN / Math.max(1, total)) * 100);
    const before = rankFor(startProfile.current.xp, profile.rank_floor);
    const after = rankFor(profile.xp, profile.rank_floor);
    const passed = goal !== undefined ? pct >= goal : null;
    const gained = saved.current ? profile.xp - startProfile.current.xp : null;
    const mins = Math.max(1, Math.round((Date.now() - t0.current) / 60000));
    const rankUp = saved.current && after.step > before.step;
    const byLesson = new Map<string, [number, number]>();
    if (exam) ans.forEach((a) => { const k = a.item.lesson; const v = byLesson.get(k) ?? [0, 0]; v[1]++; if (a.ok) v[0]++; byLesson.set(k, v); });
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <h1 className="text-3xl font-black">{passed !== null ? (passed ? 'Тэнцлээ!' : `${goal}% хэрэгтэй`) : exam ? (pct >= 90 ? 'Шалгалтад бэлэн!' : pct >= 70 ? 'Ойрхон байна!' : 'Давтлага хэрэгтэй') : mistakes.length === 0 ? 'Төгс! Нэг ч алдаагүй.' : 'Хичээл дууслаа!'}</h1>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-3"><div className="text-2xl font-black">{gained === null ? '…' : '+' + gained}</div><div className="text-xs font-bold text-ink-soft">XP</div></div>
          <div className="rounded-2xl border-2 border-ok/40 bg-ok-soft p-3"><div className="text-2xl font-black">{pct}%</div><div className="text-xs font-bold text-ink-soft">{exam ? 'Оноо' : 'Эхний оролдлогоор'}</div></div>
          <div className="rounded-2xl border-2 border-line p-3"><div className="text-2xl font-black">{mins}′</div><div className="text-xs font-bold text-ink-soft">Хугацаа</div></div>
        </div>
        {passed === false && <p className="mt-2 font-bold text-ink-soft">Энэ хэсгийг давахын тулд эхний оролдлогоор {goal}%-иас дээш авах хэрэгтэй. Алдаагаа хараад дахин оролдоорой.</p>}
        {passed && nextHref && <p className="mt-2 font-bold text-ok">Дараагийн хэсэг нээгдлээ.</p>}
        {saving && <div className="mt-4 flex items-center gap-2 text-sm font-bold text-ink-soft"><Spinner /> Хадгалж байна…</div>}
        {saveErr && <div className="mt-4"><Alert>Хадгалж чадсангүй: {saveErr} <button className="underline" onClick={save}>Дахин оролдох</button></Alert></div>}
        {rankUp && (
          <div className="mt-6 flex animate-pop items-center gap-4 rounded-3xl border-2 border-brand bg-brand-soft p-4">
            <RankBadge rankIndex={after.rankIndex} stars={after.stars} size={64} />
            <div><div className="text-sm font-extrabold uppercase text-brand">{after.rankIndex > before.rankIndex ? 'Шинэ цол!' : 'Шинэ од!'}</div>
              <div className="text-xl font-black">{after.rank.de} · {'★'.repeat(after.stars)}</div><div className="text-sm text-ink-soft">{after.rank.mn}</div></div>
          </div>
        )}
        {exam && byLesson.size > 0 && (
          <div className="card mt-6"><h2 className="h2">Бүлэг тус бүр</h2>
            <ul className="mt-2 space-y-1 text-sm">{Array.from(byLesson.entries()).map(([k, [a, b]]) => {
              const l = LESSON_BY_ID[k];
              return <li key={k} className="flex justify-between font-bold"><span>{l ? lessonLabel(l) + ' · ' + l.title : 'Цаг & тоо'}</span><span className={a === b ? 'text-ok' : 'text-bad'}>{a}/{b}</span></li>;
            })}</ul>
          </div>
        )}
        {mistakes.length > 0 && (
          <div className="mt-6">
            <h2 className="h2">Алдаанууд ({mistakes.length})</h2>
            <p className="text-sm text-ink-soft">Эдгээр нь “Давтах” хэсэгт нэмэгдлээ.</p>
            <div className="mt-3 space-y-2">
              {mistakes.map((m, k) => (
                <div key={m.id + k} className="rounded-2xl border-l-4 border-bad bg-bad-soft/60 p-3 text-sm">
                  <div className="font-bold">{questionText(m)}</div>
                  <div className="mt-0.5">→ <b>{rightText(m)}</b></div>
                  {'e' in m && m.e && <div className="mt-0.5 text-ink-soft">{m.e}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {passed && nextHref
            ? <Link className="btn-primary" href={nextHref}>Дараагийн хэсэг</Link>
            : <button className="btn-primary" onClick={restart}>{mistakes.length ? 'Дахин хийх' : 'Шинэ асуултууд'}</button>}
          {mistakes.length > 0 && <Link className="btn-ghost" href="/review">Алдаагаа давтах</Link>}
          <Link className="btn-ghost" href="/learn">Нүүр</Link>
        </div>
      </div>
    );
  }

  if (!cur) return null;
  const progress = done / Math.max(1, total);

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
      <div className="flex items-center gap-3">
        <Link href="/learn" className="rounded-full bg-line p-2" aria-label="Гарах"><X className="h-5 w-5" /></Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-ok transition-all duration-300" style={{ width: progress * 100 + '%' }} /></div>
        {exam ? <span className="font-black tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
          : <span className="text-sm font-black text-amber-600 tabular-nums">+{xpLocal}</span>}
        {tip && <button className="rounded-full bg-brand-soft p-2 text-brand" onClick={() => setShowTip(true)} aria-label="Дүрэм харах"><BookOpen className="h-5 w-5" /></button>}
      </div>
      <div className="mt-1 text-xs font-bold text-ink-faint">{title}</div>

      <div key={cur.id + turn} className="flex-1 animate-pop pb-48 pt-6">
        <div className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">{KIND[cur.t]}{firstWrong.current.has(cur.id) && !exam ? ' · дахин' : ''}</div>

        {cur.t === 'mc' && (
          <>
            <div className="mt-3 flex items-start gap-2 text-xl font-bold leading-snug">
              <span className="flex-1">{cur.q}</span>
              <button className="text-ink-faint hover:text-brand" onClick={() => speak(cur.q)} aria-label="Сонсох"><Volume2 className="h-6 w-6" /></button>
            </div>
            <div className="mt-6 grid gap-3">
              {cur.o.map((o, i) => {
                const shown = state === 'shown';
                const cls = shown && i === cur.a ? 'border-ok bg-ok-soft' : shown && i === sel ? 'border-bad bg-bad-soft animate-shake' : sel === i ? 'border-brand bg-brand-soft' : 'border-line';
                return (
                  <button key={i} disabled={shown} onClick={() => setSel(i)} className={'flex items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-[17px] font-bold transition ' + cls}>
                    <kbd className="hidden h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-line text-xs text-ink-faint sm:grid">{i + 1}</kbd>{o}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {(cur.t === 'fill' || cur.t === 'num') && (
          <>
            <div className="mt-3 text-xl font-bold leading-[2.4]">
              {cur.t === 'num' ? (
                <><div>{cur.q}</div>
                  <input className="input mt-3 text-lg font-bold" value={vals[0] ?? ''} disabled={state === 'shown'} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false}
                    onFocus={(e) => (lastInput.current = e.currentTarget)} onChange={(e) => setVals([e.target.value])} aria-label="Хариулт" /></>
              ) : cur.q.split('___').map((part, k, arr) => (
                <span key={k}>{part}{k < arr.length - 1 && (
                  <input value={vals[k] ?? ''} disabled={state === 'shown'} autoFocus={k === 0} autoComplete="off" autoCapitalize="off" spellCheck={false}
                    onFocus={(e) => (lastInput.current = e.currentTarget)} onChange={(e) => setVals((v) => v.map((x, j) => (j === k ? e.target.value : x)))}
                    aria-label={`Нөхөх ${k + 1}`}
                    className={'mx-1 inline-block rounded-lg border-b-4 bg-brand-soft px-2 py-0.5 text-center font-black outline-none focus:border-brand ' + (cur.wide ? 'w-56 max-w-full' : 'w-32 max-w-[45%]') + ' ' +
                      (state === 'shown' ? (lastOk ? 'border-ok' : 'border-bad') : 'border-ink')} />
                )}</span>
              ))}
            </div>
            {state === 'ask' && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {UML.map((c) => (
                  <button key={c} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} className="rounded-xl border-2 border-line px-3 py-1.5 font-black"
                    onClick={() => {
                      const el = lastInput.current; if (!el) return;
                      const k = cur.t === 'num' ? 0 : Array.from(el.parentElement?.parentElement?.querySelectorAll('input') ?? []).indexOf(el);
                      const p = el.selectionStart ?? el.value.length;
                      const nv = el.value.slice(0, p) + c + el.value.slice(el.selectionEnd ?? p);
                      setVals((v) => v.map((x, j) => (j === Math.max(0, k) ? nv : x)));
                      requestAnimationFrame(() => { el.focus(); el.setSelectionRange(p + 1, p + 1); });
                    }}>{c}</button>
                ))}
              </div>
            )}
          </>
        )}

        {cur.t === 'order' && (
          <>
            <p className="mt-2 text-sm text-ink-soft">Үгсийг дарж зөв дараалалд оруул.</p>
            <div className="mt-4 flex min-h-[64px] flex-wrap content-start gap-2 border-y-2 border-line py-3">
              {line.map((t, k) => (
                <button key={t.i} disabled={state === 'shown'} onClick={() => setLine((l) => l.filter((_, j) => j !== k))} className="rounded-xl border-2 border-b-4 border-line bg-white px-3 py-2 font-bold">{t.w}</button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {tiles.map((t) => {
                const used = line.includes(t);
                return <button key={t.i} disabled={used || state === 'shown'} onClick={() => setLine((l) => [...l, t])}
                  className={'rounded-xl border-2 border-b-4 border-line bg-white px-3 py-2 font-bold ' + (used ? 'invisible' : '')}>{t.w}</button>;
              })}
            </div>
          </>
        )}

        {cur.t === 'art' && (
          <>
            <div className="mt-8 text-center text-4xl font-black">{cur.w}</div>
            <div className="mt-1 text-center text-ink-soft">{cur.mn}</div>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {(['der', 'das', 'die'] as const).map((a) => (
                <button key={a} disabled={state === 'shown'} onClick={() => setSel(a)}
                  className={'rounded-2xl py-5 text-2xl font-black text-white shadow-btn transition active:translate-y-1 ' +
                    (a === 'der' ? 'bg-der' : a === 'das' ? 'bg-das' : 'bg-die') + ' ' +
                    ((state === 'shown' ? a !== cur.art : sel !== null && sel !== a) ? 'opacity-30' : '') + (sel === a && state === 'ask' ? ' ring-4 ring-ink/30' : '')}>{a}</button>
              ))}
            </div>
          </>
        )}

        {cur.t === 'match' && (
          <>
            <div className="mt-2 font-bold">{cur.q ?? 'Утгыг нь тааруул'}</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex min-w-0 flex-col gap-2">
                {mL.map((x) => (
                  <button key={x.i} disabled={mDone.includes(x.i) || state === 'shown'} onClick={() => setMSel(x.i)}
                    className={'rounded-xl border-2 border-b-4 px-2 py-3 text-sm font-bold transition ' + (mDone.includes(x.i) ? 'border-ok/40 opacity-40' : mFlash === x.i ? 'border-bad bg-bad-soft' : mSel === x.i ? 'border-brand bg-brand-soft' : 'border-line')}>{x.s}</button>
                ))}
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                {mR.map((x) => (
                  <button key={x.i} disabled={mDone.includes(x.i) || state === 'shown'}
                    onClick={() => {
                      if (mSel === null) return;
                      if (x.i === mSel) { setMDone((d) => [...d, x.i]); setMSel(null); }
                      else { setMBad((b) => b + 1); setMFlash(mSel); setTimeout(() => setMFlash(null), 450); }
                    }}
                    className={'rounded-xl border-2 border-b-4 px-2 py-3 text-sm font-bold transition ' + (mDone.includes(x.i) ? 'border-ok/40 opacity-40' : 'border-line')}>{x.s}</button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className={'fixed inset-x-0 bottom-0 z-40 border-t-2 ' + (state === 'shown' ? (lastOk ? 'border-ok bg-ok-soft' : 'border-bad bg-bad-soft') : 'border-line bg-white')}
        style={{ paddingBottom: 'calc(14px + env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 pt-3.5">
          <div className="min-w-0 flex-1 basis-64">
            {state === 'shown' && (
              <>
                <div className={'text-lg font-black ' + (lastOk ? 'text-ok' : 'text-bad')}>
                  {lastOk ? `${PRAISE[done % PRAISE.length]} ${combo >= 3 ? `· ${combo} дараалан` : ''}` : 'Зөв хариулт:'}
                </div>
                <div className="flex items-center gap-1.5 font-bold">
                  <span>{rightText(cur)}</span>
                  {cur.t !== 'match' && cur.t !== 'num' && <button onClick={() => speak(rightText(cur))} className="text-ink-soft" aria-label="Сонсох"><Volume2 className="h-4 w-4" /></button>}
                </div>
                {'e' in cur && cur.e && <div className="mt-0.5 text-sm text-ink-soft">{cur.e}</div>}
                {!lastOk && <div className="mt-0.5 text-xs font-bold text-ink-soft">Энэ асуулт төгсгөлд дахин гарна.</div>}
              </>
            )}
          </div>
          {state === 'ask'
            ? <button className="btn-primary min-w-[150px]" disabled={!ready} onClick={check}>{exam ? 'Дараах' : 'Шалгах'}</button>
            : <button className={(lastOk ? 'btn-ok' : 'btn-bad') + ' min-w-[150px]'} onClick={advance} autoFocus>Үргэлжлүүлэх</button>}
        </div>
      </div>

      {showTip && tip && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={() => setShowTip(false)}>
          <div className="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex justify-between"><h2 className="h2">Дүрэм</h2><button onClick={() => setShowTip(false)} aria-label="Хаах"><X /></button></div>
            <div className="tip" dangerouslySetInnerHTML={{ __html: tip }} />
          </div>
        </div>
      )}
    </div>
  );
}
