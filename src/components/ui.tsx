'use client';
import { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#FF6B00" />
        <path d="M14 44 L32 16 L50 44 Z" fill="#fff" />
        <rect x="14" y="44" width="36" height="6" rx="3" fill="#FFD7B8" />
        <circle cx="32" cy="36" r="5" fill="#FF6B00" />
      </svg>
      <span className="text-xl font-black tracking-tight text-ink">
        Deutsch<span className="text-brand">Weg</span>
      </span>
    </span>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={'h-5 w-5 animate-spin ' + className} aria-label="Ачаалж байна" />;
}

export function Alert({ kind = 'bad', children }: { kind?: 'bad' | 'ok' | 'info'; children: React.ReactNode }) {
  const cls = kind === 'bad' ? 'border-bad/30 bg-bad-soft text-bad' : kind === 'ok' ? 'border-ok/30 bg-ok-soft text-ok' : 'border-brand/30 bg-brand-soft text-brand-ink';
  return <div role="alert" className={'rounded-2xl border-2 px-4 py-3 text-sm font-bold ' + cls}>{children}</div>;
}

export function PasswordInput(props: { id: string; value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={props.id} type={show ? 'text' : 'password'} className="input pr-12" value={props.value} onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder} autoComplete={props.autoComplete ?? 'current-password'} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-faint hover:text-ink" aria-label={show ? 'Нууц үг нуух' : 'Нууц үг харах'}>
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

/** Нууц үгийн шаардлага: 8+ тэмдэгт, үсэг, тоо */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return 'Нууц үг хамгийн багадаа 8 тэмдэгт байна.';
  if (!/[A-Za-zА-Яа-яЁёӨөҮүÄÖÜäöüß]/.test(pw) || !/\d/.test(pw)) return 'Нууц үгэнд үсэг ба тоо хоёулаа орно.';
  return null;
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={'h-3 overflow-hidden rounded-full bg-line ' + className}>
      <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value * 100))}%` }} />
    </div>
  );
}
