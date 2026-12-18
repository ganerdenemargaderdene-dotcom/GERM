'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BookOpen, CalendarCheck, Flame, Globe2, PenLine, RotateCcw } from 'lucide-react';
import { useProfile } from '@/components/ProfileProvider';
import { RankBadge } from '@/components/RankBadge';
import { Alert, Logo, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { CURRENT_UPDATE } from '@/content/updates';

const SLIDES = [
  { icon: BookOpen, title: 'Сургалтын зам', body: 'A1.1 (L1–12) ба A1.2 (L13–24) бүлгүүд замаар байрласан. Бүлэг дээр дарахад эхлээд дүрмийн товч тайлбар гарна, дараа нь 12 асуулттай хичээл эхэлнэ.' },
  { icon: RotateCcw, title: 'Алдсан бол дахин', body: 'Алдсан асуулт хичээлийн төгсгөлд дахин гарна. Мөн “Давтах” хэсэгт хадгалагдаж, 3 удаа дараалан зөв хариулах хүртэл давтагдана.' },
  { icon: PenLine, title: 'Бичих даалгавар', body: 'Бүлэг бүрт бичих даалгавар бий. Бичээд “Шалгах” дарахад алдааг чинь олж, засаж, зөвлөгөө өгнө. Загвар хариулт ч харж болно.' },
  { icon: Flame, title: 'Streak, XP, цол', body: 'Зөв хариулт бүр 10 XP. Өдөр бүр ядаж нэг хичээл хийвэл streak (гал) өснө. XP цуглуулж Rekrut-аас General хүртэл цол ахина — цол бүр 3 одтой.', rank: true },
  { icon: CalendarCheck, title: 'Төлөвлөгөө', body: '“Төлөвлөгөө” хэсэгт шалгалтын огноогоо оруулбал өдөр бүрийн төлөвлөгөө автоматаар гарна. Өөрөө ч нэмж, тэмдэглэж болно.' },
  { icon: Globe2, title: 'Германы тухай', body: 'Германы тухай сонирхолтой асуултад хариулж XP аваарай. Асуух зүйл, санал байвал админ руу шууд илгээнэ.' },
];
const GOALS = [{ xp: 30, t: 'Хөнгөн', d: '~5 мин' }, { xp: 50, t: 'Ердийн', d: '~10 мин' }, { xp: 100, t: 'Нухацтай', d: '~20 мин' }, { xp: 200, t: 'Эрчимтэй', d: '~40 мин' }];

export default function Welcome() {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const [i, setI] = useState(0);
  const [goal, setGoal] = useState(50);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const last = i === SLIDES.length;

  async function done() {
    setBusy(true); setErr(null);
    const { data, error } = await getSupabase().from('profiles').update({ onboarded: true, daily_goal: goal, seen_update: CURRENT_UPDATE }).eq('id', profile.id).select('*').single();
    if (error) { setErr(mnError(error)); setBusy(false); return; }
    setProfile(data);
    router.replace('/learn');
  }

  const S = SLIDES[i];
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      <div className="flex items-center justify-between">
        <Logo size={28} />
        {!last && <button className="text-sm font-bold text-ink-faint" onClick={() => setI(SLIDES.length)}>Алгасах</button>}
      </div>
      <div className="mt-6 flex gap-1.5">{Array.from({ length: SLIDES.length + 1 }).map((_, k) => <div key={k} className={'h-2 flex-1 rounded-full ' + (k <= i ? 'bg-brand' : 'bg-line')} />)}</div>
      {!last ? (
        <div className="mt-10 flex-1 animate-pop" key={i}>
          {i === 0 && <p className="mb-2 font-extrabold text-brand">Сайн уу, {profile.display_name || 'найз аа'}! 👋</p>}
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-brand-soft"><S.icon className="h-10 w-10 text-brand" /></div>
          <h1 className="mt-6 text-3xl font-black">{S.title}</h1>
          <p className="mt-3 text-lg leading-relaxed text-ink-soft">{S.body}</p>
          {S.rank && <div className="mt-6 flex items-end gap-3"><RankBadge rankIndex={0} stars={1} size={48} /><RankBadge rankIndex={6} stars={2} size={56} /><RankBadge rankIndex={11} stars={3} size={64} /><RankBadge rankIndex={15} stars={3} size={72} /></div>}
        </div>
      ) : (
        <div className="mt-10 flex-1 animate-pop">
          <h1 className="text-3xl font-black">Өдрийн зорилгоо сонго</h1>
          <p className="mt-2 text-ink-soft">Дараа нь “Төлөвлөгөө” хэсгээс өөрчилж болно.</p>
          <div className="mt-6 grid gap-3">
            {GOALS.map((g) => (
              <button key={g.xp} onClick={() => setGoal(g.xp)} className={'flex items-center justify-between rounded-2xl border-2 px-4 py-4 text-left font-extrabold shadow-card transition ' + (goal === g.xp ? 'border-brand bg-brand-soft' : 'border-line')}>
                <span>{g.t} <span className="font-bold text-ink-faint">· {g.d}</span></span><span className="text-brand">{g.xp} XP</span>
              </button>
            ))}
          </div>
          {err && <div className="mt-4"><Alert>{err}</Alert></div>}
        </div>
      )}
      <div className="mt-8 flex gap-3">
        {i > 0 && <button className="btn-ghost" onClick={() => setI(i - 1)}>Буцах</button>}
        {!last ? <button className="btn-primary flex-1" onClick={() => setI(i + 1)}>Үргэлжлүүлэх</button>
          : <button className="btn-primary flex-1" onClick={done} disabled={busy}>{busy ? <Spinner /> : 'Сурч эхлэх!'}</button>}
      </div>
    </main>
  );
}
