import Link from 'next/link';
import { BookOpen, Flame, Medal, PenLine, RotateCcw, CalendarCheck } from 'lucide-react';
import { Logo } from '@/components/ui';

const FEATURES = [
  { icon: BookOpen, t: '24 бүлэг, A1.1 + A1.2', d: 'Бүлэг бүрийн дүрмийн товч тайлбар, 780+ дасгал.' },
  { icon: RotateCcw, t: 'Алдааны давталт', d: 'Алдсан асуулт тань цээжлэх хүртэл дахин гарна.' },
  { icon: PenLine, t: 'Бичих даалгавар', d: 'Бичсэнийг тань шалгаж, засаж, зөвлөгөө өгнө.' },
  { icon: Flame, t: 'Streak, XP', d: 'Өдөр бүр бага багаар — гал тасраагүй л бол болно.' },
  { icon: Medal, t: 'Цэргийн цол', d: 'Rekrut-аас General хүртэл 16 цол, цол бүр 3 одтой.' },
  { icon: CalendarCheck, t: 'Төлөвлөгөө', d: 'Шалгалтын огноогоо оруулбал өдөр бүрийн төлөвлөгөө гарна.' },
];

export default function Landing() {
  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/login" className="btn-ghost px-4 py-2 text-sm">Нэвтрэх</Link>
      </header>
      <section className="mt-10 grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="chip border-brand/30 bg-brand-soft text-brand-ink">Герман хэл · A1 түвшин</p>
          <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Өдөрт 10 минут.<br /><span className="text-brand">Шалгалтандаа 100.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink-soft">Бүлэг бүлгээр дүрмээ үзээд, тоглоом шиг дасгал хийж, бичих даалгавраа шалгуулаарай. Утас, компьютер аль алинаас нь нэг хаягаараа.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-primary">Эхлэх — үнэгүй</Link>
            <Link href="/login" className="btn-ghost">Надад хаяг бий</Link>
          </div>
          <p className="mt-3 text-sm text-ink-faint">Бүртгүүлэхдээ сургуулийн имэйлээ ашиглана.</p>
        </div>
        <div className="card relative overflow-hidden border-brand/20 bg-brand-soft">
          <div className="text-sm font-extrabold uppercase tracking-wide text-brand-ink">Жишээ дасгал</div>
          <div className="mt-3 text-xl font-extrabold">Ich habe ___ Bruder.</div>
          <div className="mt-4 grid gap-2">
            {['ein', 'einen', 'eine'].map((o, i) => (
              <div key={o} className={'rounded-2xl border-2 bg-white px-4 py-3 font-bold ' + (i === 1 ? 'border-ok bg-ok-soft' : 'border-line')}>{o}</div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-ok-soft p-3 text-sm font-bold text-ok">Зөв! der Bruder → Akkusativ: einen. +10 XP</div>
        </div>
      </section>
      <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.t} className="card">
            <f.icon className="h-7 w-7 text-brand" />
            <div className="mt-3 font-black">{f.t}</div>
            <p className="mt-1 text-sm text-ink-soft">{f.d}</p>
          </div>
        ))}
      </section>
      <footer className="mt-14 text-center text-xs text-ink-faint">Агуулга нь A1 түвшний сэдэв, дүрмийн дарааллаар бие даан бичигдсэн дасгалууд.</footer>
    </main>
  );
}
