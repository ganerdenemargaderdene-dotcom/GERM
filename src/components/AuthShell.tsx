import Link from 'next/link';
import { Logo } from './ui';

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      <Link href="/" className="self-start"><Logo size={32} /></Link>
      <div className="mt-8 flex-1">
        <h1 className="h1">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-8 text-center text-sm text-ink-soft">{footer}</div>}
    </main>
  );
}

export function Steps({ step, total }: { step: number; total: number }) {
  return (
    <div className="mb-6 flex gap-2" aria-label={`Алхам ${step}/${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={'h-2 flex-1 rounded-full ' + (i < step ? 'bg-brand' : 'bg-line')} />
      ))}
    </div>
  );
}
