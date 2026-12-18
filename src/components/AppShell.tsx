'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CalendarCheck, Flame, Globe2, PenLine, RotateCcw, Shield, User, Zap } from 'lucide-react';
import { useProfile } from './ProfileProvider';
import { Logo, ProgressBar } from './ui';
import { RankBadge } from './RankBadge';
import { WhatsNew } from './WhatsNew';
import { rankFor } from '@/lib/ranks';
import { liveStreak, mnToday } from '@/lib/dates';

const NAV = [
  { href: '/learn', label: 'Сурах', icon: BookOpen, mobile: true },
  { href: '/review', label: 'Давтах', icon: RotateCcw, mobile: true },
  { href: '/write', label: 'Бичих', icon: PenLine, mobile: true },
  { href: '/plan', label: 'Төлөвлөгөө', icon: CalendarCheck, mobile: true },
  { href: '/germany', label: 'Герман', icon: Globe2, mobile: false },
  { href: '/profile', label: 'Би', icon: User, mobile: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { profile } = useProfile();
  const path = usePathname();
  const r = rankFor(profile.xp, profile.rank_floor);
  const streak = liveStreak(profile.streak, profile.last_active);
  const todayXp = profile.today === mnToday() ? profile.today_xp : 0;
  const nav = profile.role === 'admin' ? [...NAV, { href: '/admin', label: 'Админ', icon: Shield, mobile: false }] : NAV;
  const active = (h: string) => path === h || path.startsWith(h + '/');

  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r-2 border-line px-4 py-6 md:flex">
        <Link href="/learn" className="px-2"><Logo size={30} /></Link>
        <nav className="mt-8 flex flex-col gap-1">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={'flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 font-extrabold uppercase tracking-wide transition ' +
              (active(n.href) ? 'border-brand/40 bg-brand-soft text-brand' : 'border-transparent text-ink-soft hover:bg-brand-soft/60')}>
              <n.icon className="h-6 w-6" /> {n.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b-2 border-line bg-white/95 backdrop-blur" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
            <Link href="/learn" className="md:hidden"><Logo size={26} /></Link>
            <div className="ml-auto flex items-center gap-2">
              <span className="chip" title="Streak — дараалсан өдөр"><Flame className={'h-4 w-4 ' + (streak > 0 ? 'text-brand' : 'text-ink-faint')} />{streak}</span>
              <span className="chip" title="Нийт XP"><Zap className="h-4 w-4 text-amber-500" />{profile.xp}</span>
              <Link href="/profile" className="flex items-center gap-1.5 rounded-full border-2 border-line py-0.5 pl-1 pr-3" title={`${r.rank.de} · ${r.stars} од`}>
                <RankBadge rankIndex={r.rankIndex} stars={r.stars} size={24} />
                <span className="hidden text-sm font-extrabold sm:inline">{r.rank.de}</span>
              </Link>
            </div>
          </div>
          <div className="mx-auto max-w-3xl px-4 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink-soft">
              <span className="shrink-0">Өнөөдөр {todayXp}/{profile.daily_goal} XP</span>
              <ProgressBar value={todayXp / profile.daily_goal} className="h-2 flex-1" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 pb-28 pt-5 md:pb-12">{children}</main>
      </div>

      <WhatsNew />
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-white md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {nav.filter((n) => n.mobile).map((n) => (
            <Link key={n.href} href={n.href} className={'flex flex-col items-center gap-0.5 py-2 text-[11px] font-extrabold ' + (active(n.href) ? 'text-brand' : 'text-ink-faint')}>
              <n.icon className="h-6 w-6" />{n.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
