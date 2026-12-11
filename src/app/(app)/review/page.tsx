'use client';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { ITEM_BY_ID, LESSON_BY_ID, lessonLabel } from '@/content';
import { questionText, rightText } from '@/components/Player';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { useAsync } from '@/lib/useAsync';
import type { ItemProgress } from '@/lib/types';

export default function Review() {
  const { profile } = useProfile();
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('item_progress').select('item_id,box,wrong,seen,updated_at')
      .eq('user_id', profile.id).gt('wrong', 0).order('wrong', { ascending: false }).limit(200);
    if (error) throw error;
    return (data as ItemProgress[]).filter((r) => ITEM_BY_ID[r.item_id]);
  }, [profile.id]);

  const open = (q.data ?? []).filter((r) => r.box < 3);
  const mastered = (q.data ?? []).filter((r) => r.box >= 3).length;
  const byLesson = new Map<string, number>();
  open.forEach((r) => { const l = ITEM_BY_ID[r.item_id].lesson; byLesson.set(l, (byLesson.get(l) ?? 0) + 1); });

  return (
    <div>
      <h1 className="h1">Алдааны давталт</h1>
      <p className="mt-1 text-ink-soft">Алдсан асуулт бүр энд цуглана. 3 удаа дараалан эхний оролдлогоор зөв хариулбал “цээжилсэн” болж жагсаалтаас гарна.</p>
      {q.loading && <div className="mt-8 flex justify-center"><Spinner className="text-brand" /></div>}
      {q.error && <div className="mt-4"><Alert>{q.error}</Alert></div>}
      {q.data && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="card text-center"><div className="text-3xl font-black text-bad">{open.length}</div><div className="text-sm font-bold text-ink-soft">Давтах асуулт</div></div>
            <div className="card text-center"><div className="text-3xl font-black text-ok">{mastered}</div><div className="text-sm font-bold text-ink-soft">Цээжилсэн</div></div>
          </div>
          <Link href="/play?mode=review" className={'btn-primary mt-5 w-full ' + (open.length ? '' : 'pointer-events-none opacity-40')}><RotateCcw className="h-5 w-5" /> Давтах · 12</Link>
          {byLesson.size > 0 && (
            <div className="card mt-6">
              <h2 className="h2">Хамгийн их алддаг бүлгүүд</h2>
              <ul className="mt-3 space-y-2">
                {Array.from(byLesson.entries()).sort((a, b) => b[1] - a[1]).map(([id, n]) => {
                  const l = LESSON_BY_ID[id];
                  return (
                    <li key={id} className="flex items-center gap-3">
                      <span className="min-w-0 flex-1 truncate font-bold">{lessonLabel(l)} · {l.title}</span>
                      <span className="chip text-bad">{n}</span>
                      <Link href={`/play?lesson=${id}`} className="text-sm font-black text-brand">Давтах</Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {open.length > 0 && (
            <div className="mt-6">
              <h2 className="h2">Хамгийн их алдсан</h2>
              <div className="mt-3 space-y-2">
                {open.slice(0, 15).map((r) => {
                  const it = ITEM_BY_ID[r.item_id];
                  return (
                    <div key={r.item_id} className="rounded-2xl border-2 border-line p-3 text-sm">
                      <div className="flex justify-between gap-2"><span className="font-bold">{questionText(it)}</span><span className="shrink-0 text-xs font-black text-bad">×{r.wrong}</span></div>
                      <div className="mt-1 text-ink-soft">→ <b className="text-ink">{rightText(it)}</b></div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {!open.length && <div className="mt-6"><Alert kind="ok">Одоогоор давтах алдаа алга. Сайн байна! Шинэ хичээл хийгээрэй.</Alert></div>}
        </>
      )}
    </div>
  );
}
