'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { ALL_ITEMS, ITEM_BY_ID, LESSONS, LESSON_BY_ID, lessonLabel } from '@/content';
import { genTimeOrNumber } from '@/content/numbers';
import { PARTS_BY_LESSON, PART_BY_ID, PASS_PCT, TEST_SECONDS_PER_ITEM, partHref, testItems } from '@/content/parts';
import type { Item } from '@/content/types';
import { Player } from '@/components/Player';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { pickItems } from '@/lib/select';
import { shuffle } from '@/lib/text';
import type { ItemProgress } from '@/lib/types';

type Session = { title: string; items: Item[]; lessonId?: string; exam?: { seconds: number }; tip?: string; goal?: number; nextHref?: string } | { empty: string };

/** Хэсгийн дараагийн алхмын хаяг */
function nextHrefOf(partId: string): string {
  const p = PART_BY_ID[partId];
  const list = PARTS_BY_LESSON[p.lesson];
  const n = list[list.findIndex((x) => x.id === partId) + 1];
  return n ? partHref(n) : '/learn';
}

function PlayInner() {
  const params = useSearchParams();
  const { profile } = useProfile();
  const [session, setSession] = useState<Session | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const build = useCallback(async (): Promise<Session> => {
    const sb = getSupabase();
    const mode = params.get('mode');
    const partId = params.get('part');
    const testId = params.get('test');
    if (partId) {
      const p = PART_BY_ID[partId];
      if (!p || !p.items.length) return { empty: 'Ийм хэсэг олдсонгүй.' };
      const l = LESSON_BY_ID[p.lesson];
      const { data, error } = await sb.from('item_progress').select('item_id,box,wrong,seen,updated_at').eq('user_id', profile.id).like('item_id', l.id + '-%');
      if (error) throw error;
      const prog = Object.fromEntries((data as ItemProgress[]).map((r) => [r.item_id, r]));
      return { title: `${lessonLabel(l)} · ${p.title}`, items: pickItems(p.items, prog, p.items.length), lessonId: p.id, tip: l.tip, goal: PASS_PCT, nextHref: nextHrefOf(p.id) };
    }
    if (testId) {
      const l = LESSON_BY_ID[testId];
      if (!l) return { empty: 'Ийм бүлэг олдсонгүй.' };
      const items = testItems(l.id, shuffle);
      return { title: `${lessonLabel(l)} · Бүлгийн шалгалт`, items, lessonId: l.id + '.T', exam: { seconds: items.length * TEST_SECONDS_PER_ITEM }, goal: PASS_PCT, nextHref: nextHrefOf(l.id + '.T') };
    }
    const lessonId = params.get('lesson');
    if (lessonId) {
      const l = LESSON_BY_ID[lessonId];
      if (!l) return { empty: 'Ийм бүлэг олдсонгүй.' };
      const { data, error } = await sb.from('item_progress').select('item_id,box,wrong,seen,updated_at').eq('user_id', profile.id).like('item_id', l.id + '-%');
      if (error) throw error;
      const prog = Object.fromEntries((data as ItemProgress[]).map((r) => [r.item_id, r]));
      // Бүлгийн холимог давтлага: хэсгийн явцад нөлөөлөхгүй (lessonId дамжуулахгүй)
      return { title: `${l.book} · ${lessonLabel(l)} · давтлага`, items: pickItems(l.items, prog, 12), tip: l.tip };
    }
    if (mode === 'time') return { title: 'Цаг & тоо', items: Array.from({ length: 12 }, genTimeOrNumber) };
    if (mode === 'review') {
      const { data, error } = await sb.from('item_progress').select('item_id,box,wrong,seen,updated_at')
        .eq('user_id', profile.id).gt('wrong', 0).lt('box', 3).order('box').order('wrong', { ascending: false }).limit(60);
      if (error) throw error;
      const its = (data as ItemProgress[]).map((r) => ITEM_BY_ID[r.item_id]).filter(Boolean);
      if (!its.length) return { empty: 'Давтах алдаа алга! Хичээл хийгээд, алдсан асуулт энд цугларна.' };
      return { title: 'Алдааны давталт', items: shuffle(its.slice(0, 30)).slice(0, 12) };
    }
    if (mode === 'exam') {
      const from = Math.max(0, LESSONS.findIndex((l) => l.id === params.get('from')));
      const toIdx = LESSONS.findIndex((l) => l.id === params.get('to'));
      const to = toIdx >= from ? toIdx : LESSONS.length - 1;
      const n = Math.min(40, Math.max(10, Number(params.get('n')) || 25));
      const range = LESSONS.slice(from, to + 1);
      const per = Math.ceil(n / range.length);
      let pool: Item[] = [];
      range.forEach((l) => { pool = pool.concat(shuffle(l.items.filter((i) => i.t !== 'match')).slice(0, per)); });
      const items = shuffle(pool).slice(0, n);
      if (range.some((l) => l.num >= 8 && l.num <= 12)) items.splice(Math.floor(items.length / 2), 0, genTimeOrNumber(), genTimeOrNumber());
      return { title: `Шалгалт · ${lessonLabel(range[0])}–${lessonLabel(range[range.length - 1])}`, items, exam: { seconds: n * 60 } };
    }
    return { title: 'Холимог дасгал', items: shuffle(ALL_ITEMS).slice(0, 12) };
  }, [params, profile.id]);

  useEffect(() => {
    let alive = true;
    setSession(null); setErr(null);
    build().then((s) => alive && setSession(s)).catch((e) => alive && setErr(mnError(e)));
    return () => { alive = false; };
  }, [build, nonce]);

  if (err) return <div className="mx-auto max-w-md px-4 py-16"><Alert>{err}</Alert><button className="btn-ghost mt-4" onClick={() => setNonce((n) => n + 1)}>Дахин оролдох</button></div>;
  if (!session) return <div className="flex min-h-dvh items-center justify-center"><Spinner className="h-8 w-8 text-brand" /></div>;
  if ('empty' in session) return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="text-5xl">🎉</div><p className="mt-4 text-lg font-bold">{session.empty}</p>
      <Link href="/learn" className="btn-primary mt-6">Сурах руу</Link>
    </div>
  );
  return <Player key={nonce} {...session} restart={() => setNonce((n) => n + 1)} />;
}

export default function PlayPage() {
  return <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><Spinner className="h-8 w-8 text-brand" /></div>}><PlayInner /></Suspense>;
}
