'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthShell, Steps } from '@/components/AuthShell';
import { CodeStep } from '@/components/CodeStep';
import { Alert, PasswordInput, Spinner, passwordProblem } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { useCooldown } from '@/lib/useCooldown';

export default function Forgot() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cd = useCooldown();

  async function sendCode() {
    const { error } = await getSupabase().auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: false } });
    if (error) throw error;
    cd.start(60);
  }

  return (
    <AuthShell title="Нууц үг сэргээх" subtitle={step === 1 ? 'Бүртгэлтэй сургуулийн имэйл рүү чинь код илгээнэ.' : undefined}
      footer={<Link href="/login" className="font-black text-brand">← Нэвтрэх рүү буцах</Link>}>
      <Steps step={step} total={3} />
      {step === 1 && (
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault(); setBusy(true); setErr(null);
          try { await sendCode(); setStep(2); } catch (x) { setErr(mnError(x)); }
          setBusy(false);
        }}>
          <div>
            <label htmlFor="email" className="label">Сургуулийн имэйл</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {err && <Alert>{err}</Alert>}
          <button className="btn-primary w-full" disabled={busy || !email.includes('@')}>{busy ? <Spinner /> : 'Код авах'}</button>
        </form>
      )}
      {step === 2 && (
        <>
          <CodeStep email={email.trim().toLowerCase()} resendLeft={cd.left} onBack={() => setStep(1)}
            onResend={async () => { try { await sendCode(); } catch (x) { setErr(mnError(x)); } }}
            onVerify={async (code) => {
              const { error } = await getSupabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: 'email' });
              if (error) return mnError(error);
              setStep(3); setErr(null);
              return null;
            }} />
          {err && <div className="mt-3"><Alert>{err}</Alert></div>}
        </>
      )}
      {step === 3 && (
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          const p = passwordProblem(pw);
          if (p) return setErr(p);
          if (pw !== pw2) return setErr('Хоёр нууц үг таарахгүй байна.');
          setBusy(true); setErr(null);
          const { error } = await getSupabase().auth.updateUser({ password: pw });
          if (error) { setErr(mnError(error)); setBusy(false); return; }
          router.replace('/learn'); router.refresh();
        }}>
          <div>
            <label htmlFor="pw" className="label">Шинэ нууц үг</label>
            <PasswordInput id="pw" value={pw} onChange={setPw} autoComplete="new-password" placeholder="8+ тэмдэгт, үсэг ба тоо" />
          </div>
          <div>
            <label htmlFor="pw2" className="label">Нууц үг давтах</label>
            <PasswordInput id="pw2" value={pw2} onChange={setPw2} autoComplete="new-password" />
          </div>
          {err && <Alert>{err}</Alert>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Нууц үг хадгалах'}</button>
        </form>
      )}
    </AuthShell>
  );
}
