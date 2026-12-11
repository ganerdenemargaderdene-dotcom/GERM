'use client';
import { useState } from 'react';
import { Alert, Spinner } from './ui';

/** Имэйлээр ирсэн кодыг оруулах алхам (6–8 оронтой) */
export function CodeStep({ email, onVerify, onResend, resendLeft, onBack }: {
  email: string;
  onVerify: (code: string) => Promise<string | null>;
  onResend: () => Promise<void>;
  resendLeft: number;
  onBack: () => void;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const valid = /^\d{6,8}$/.test(code);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setErr(null);
    const problem = await onVerify(code);
    if (problem) setErr(problem);
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert kind="info">
        <span className="font-black">{email}</span> хаяг руу код илгээлээ. Outlook-ийн <b>Inbox</b> болон <b>Junk Email</b> хавтсаа шалгаарай.
      </Alert>
      <div>
        <label htmlFor="code" className="label">Баталгаажуулах код</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} className="input text-center text-2xl font-black tracking-[0.4em]"
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••••" autoFocus />
      </div>
      {err && <Alert>{err}</Alert>}
      <button className="btn-primary w-full" disabled={!valid || busy}>{busy ? <Spinner /> : 'Баталгаажуулах'}</button>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onBack} className="font-bold text-ink-soft hover:text-ink">← Имэйл солих</button>
        <button type="button" disabled={resendLeft > 0} onClick={() => onResend()} className="font-bold text-brand disabled:text-ink-faint">
          {resendLeft > 0 ? `Дахин илгээх (${resendLeft}с)` : 'Код дахин илгээх'}
        </button>
      </div>
    </form>
  );
}
