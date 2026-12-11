'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { AuthShell } from '@/components/AuthShell';
import { Alert, PasswordInput, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: pw });
    if (error) { setErr(mnError(error)); setBusy(false); return; }
    const next = params.get('next');
    router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/learn');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">Сургуулийн имэйл</label>
        <input id="email" type="email" inputMode="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="pw" className="label">Нууц үг</label>
          <Link href="/forgot" className="text-sm font-bold text-brand">Нууц үг мартсан?</Link>
        </div>
        <PasswordInput id="pw" value={pw} onChange={setPw} />
      </div>
      {err && <Alert>{err}</Alert>}
      <button className="btn-primary w-full" disabled={busy || !email || !pw}>{busy ? <Spinner /> : 'Нэвтрэх'}</button>
    </form>
  );
}

export default function Login() {
  return (
    <AuthShell title="Тавтай морил!" subtitle="Утас, компьютер аль ч төхөөрөмжөөс нэг хаягаараа нэвтэрнэ."
      footer={<>Хаяг байхгүй юу? <Link href="/signup" className="font-black text-brand">Бүртгүүлэх</Link></>}>
      <Suspense fallback={<Spinner />}><LoginForm /></Suspense>
    </AuthShell>
  );
}
