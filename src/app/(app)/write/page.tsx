'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { LESSON_BY_ID, lessonLabel } from '@/content';
import { WRITING } from '@/content/writing';
import { useProfile } from '@/components/ProfileProvider';
import { Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { useAsync } from '@/lib/useAsync';

function WriteList() {
  const { profile } = useProfile();
  const focus = useSearchParams().get('lesson');
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('writings').select('task_id').eq('user_id', profile.id).eq('passed', true).limit(1000);
    if (error) throw error;
    return new Set((data ?? []).map((r: { task_id: string }) => r.task_id));
  }, [profile.id]);
  const list = focus ? [...WRITING.filter((w) => w.lesson === focus), ...WRITING.filter((w) => w.lesson !== focus)] : WRITING;
  return (
    <div>
      <h1 className="h1">Бичих даалгавар</h1>
      <p className="mt-1 text-ink-soft">Бүлэг бүрт нэг даалгавар. Бүх шаардлагыг хангасан бичвэр хадгалбал бүлэг дуусна (+40 XP). Бичих даалгаваргүйгээр бүлэг дуусахгүй.</p>
      {q.loading && <div className="mt-6 flex justify-center"><Spinner className="text-brand" /></div>}
      <div className="mt-5 grid gap-2">
        {list.map((w) => {
          const l = LESSON_BY_ID[w.lesson];
          const done = q.data?.has(w.id);
          return (
            <Link key={w.id} href={`/write/${w.id}`} className={'flex items-center gap-3 rounded-2xl border-2 p-4 shadow-card transition hover:bg-brand-soft ' + (focus === w.lesson ? 'border-brand' : 'border-line')}>
              {done ? <CheckCircle2 className="h-6 w-6 shrink-0 text-ok" /> : <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-line text-[10px] font-black text-ink-faint">{l.num}</span>}
              <span className="min-w-0 flex-1"><span className="block font-black">{w.title}</span><span className="block truncate text-sm text-ink-soft">{l.book} · {lessonLabel(l)} · {w.mn}</span></span>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink-faint" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function WritePage() {
  return <Suspense fallback={<Spinner className="text-brand" />}><WriteList /></Suspense>;
}
