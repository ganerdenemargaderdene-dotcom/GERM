'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AuthShell, Steps } from '@/components/AuthShell';
import { CodeStep } from '@/components/CodeStep';
import { Alert, PasswordInput, Spinner, passwordProblem } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { useCooldown } from '@/lib/useCooldown';

export default function Signup() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [domains, setDomains] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cd = useCooldown();

  useEffect(() => {
    getSupabase().rpc('allowed_domains').then(({ data }) => { if (Array.isArray(data)) setDomains(data as string[]); });
  }, []);

  async function sendCode() {
    const sb = getSupabase();
    const e = email.trim().toLowerCase();
    const { data: ok, error: e1 } = await sb.rpc('email_allowed', { p_email: e });
    if (e1) throw e1;
    if (!ok) throw new Error(`Зөвхөн сургуулийн имэйл хаяг зөвшөөрөгдөнө${domains.length ? ' (@' + domains.join(', @') + ')' : ''}.`);
    const { error } = await sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    if (error) throw error;
    cd.start(60);
  }

  async function submitEmail(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy) return;
    setBusy(true); setErr(null);
    try { await sendCode(); setStep(2); } catch (e) { setErr(mnError(e)); }
    setBusy(false);
  }

  async function verify(code: string) {
    const { error } = await getSupabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: 'email' });
    if (error) return mnError(error);
    setName(email.split('@')[0]);
    setStep(3);
    return null;
  }

  async function finish(ev: React.FormEvent) {
    ev.preventDefault();
    const p = passwordProblem(pw);
    if (p) return setErr(p);
    if (pw !== pw2) return setErr('Хоёр нууц үг таарахгүй байна.');
    if (name.trim().length < 2) return setErr('Нэрээ оруулна уу (2+ тэмдэгт).');
    setBusy(true); setErr(null);
    try {
      const sb = getSupabase();
      const { data: u, error } = await sb.auth.updateUser({ password: pw });
      // Хуучин хаягаар дахин бүртгүүлж байгаа бөгөөд нууц үг нь өөрчлөгдөөгүй бол алдаа биш
      if (error && error.code !== 'same_password' && !/different from the old/i.test(error.message)) throw error;
      const uid = u?.user?.id ?? (await sb.auth.getUser()).data.user?.id;
      if (uid) await sb.from('profiles').update({ display_name: name.trim().slice(0, 40) }).eq('id', uid);
      router.replace('/welcome');
      router.refresh();
    } catch (e) { setErr(mnError(e)); setBusy(false); }
  }

  return (
    <AuthShell title={step === 1 ? 'Шинэ хаяг нээх' : step === 2 ? 'Кодоо оруулна уу' : 'Нууц үгээ тохируулах'}
      subtitle={step === 1 ? 'Сургуулийн имэйл рүү чинь 6 оронтой код очно.' : step === 3 ? 'Дараа нь энэ имэйл, нууц үгээрээ аль ч төхөөрөмжөөс нэвтэрнэ.' : undefined}
      footer={<>Хаяг байгаа юу? <Link href="/login" className="font-black text-brand">Нэвтрэх</Link></>}>
      <Steps step={step} total={3} />
      {step === 1 && (
        <form onSubmit={submitEmail} className="space-y-4">
          <div>
            <label htmlFor="email" className="label">Сургуулийн имэйл</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" className="input" placeholder={`ner@${domains[0] ?? 'num.edu.mn'}`}
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            {domains.length > 0 && <p className="mt-1.5 text-xs text-ink-faint">Зөвшөөрөгдсөн: @{domains.join(', @')}</p>}
          </div>
          {err && <Alert>{err}</Alert>}
          <button className="btn-primary w-full" disabled={busy || !email.includes('@')}>{busy ? <Spinner /> : 'Код авах'}</button>
        </form>
      )}
      {step === 2 && (
        <CodeStep email={email.trim().toLowerCase()} onVerify={verify} resendLeft={cd.left} onBack={() => { setStep(1); setErr(null); }}
          onResend={async () => { try { await sendCode(); } catch (e) { setErr(mnError(e)); } }} />
      )}
      {step === 2 && err && <div className="mt-3"><Alert>{err}</Alert></div>}
      {step === 3 && (
        <form onSubmit={finish} className="space-y-4">
          <div>
            <label htmlFor="name" className="label">Таны нэр (бусдад харагдахгүй)</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="nickname" />
          </div>
          <div>
            <label htmlFor="pw" className="label">Шинэ нууц үг</label>
            <PasswordInput id="pw" value={pw} onChange={setPw} autoComplete="new-password" placeholder="8+ тэмдэгт, үсэг ба тоо" />
          </div>
          <div>
            <label htmlFor="pw2" className="label">Нууц үг давтах</label>
            <PasswordInput id="pw2" value={pw2} onChange={setPw2} autoComplete="new-password" />
          </div>
          {err && <Alert>{err}</Alert>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Хадгалаад эхлэх'}</button>
        </form>
      )}
    </AuthShell>
  );
}
