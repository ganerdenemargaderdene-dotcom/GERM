'use client';
import { useCallback, useEffect, useState } from 'react';
import { MessageCircleQuestion, Send } from 'lucide-react';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { useAsync } from '@/lib/useAsync';
import type { Message, Profile } from '@/lib/types';

type Q = { id: number; question: string; options: string[]; answered: boolean };
type Res = { correct: boolean; answer: number; explanation: string; xp: number };

const KINDS: { v: Message['kind']; t: string }[] = [
  { v: 'question', t: 'Асуулт (хэл, дүрэм, Герман)' },
  { v: 'trivia', t: 'Германы тухай асуулт санал болгох' },
  { v: 'feedback', t: 'Сайтын талаар санал / алдаа' },
];

export default function Germany() {
  const [tab, setTab] = useState<'quiz' | 'ask'>('quiz');
  return (
    <div>
      <h1 className="h1">Герман улс</h1>
      <p className="mt-1 text-ink-soft">Германы тухай асуултад хариулж XP аваарай. Асуух зүйлээ админ руу илгээж болно.</p>
      <div className="mt-5 flex rounded-2xl border-2 border-line p-1" role="tablist">
        <button role="tab" aria-selected={tab === 'quiz'} onClick={() => setTab('quiz')} className={'flex-1 rounded-xl py-2 font-black ' + (tab === 'quiz' ? 'bg-brand text-white' : 'text-ink-soft')}>Асуулт хариулт</button>
        <button role="tab" aria-selected={tab === 'ask'} onClick={() => setTab('ask')} className={'flex-1 rounded-xl py-2 font-black ' + (tab === 'ask' ? 'bg-brand text-white' : 'text-ink-soft')}>Надад асуух</button>
      </div>
      {tab === 'quiz' ? <Quiz /> : <Ask />}
    </div>
  );
}

function Quiz() {
  const { setProfile, profile } = useProfile();
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Res | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null); setQs(null); setI(0); setRes(null); setChoice(null); setScore(0);
    const { data, error } = await getSupabase().rpc('get_trivia', { p_limit: 10 });
    if (error) return setErr(mnError(error));
    setQs((data ?? []) as Q[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function answer(k: number) {
    if (!qs || res) return;
    setChoice(k);
    const { data, error } = await getSupabase().rpc('answer_trivia', { p_id: qs[i].id, p_choice: k });
    if (error) { setErr(mnError(error)); setChoice(null); return; }
    const r = data as Res;
    setRes(r);
    if (r.correct) setScore((s) => s + 1);
    if (r.xp > 0) {
      const { data: p } = await getSupabase().from('profiles').select('*').eq('id', profile.id).single();
      if (p) setProfile(p as Profile);
    }
  }

  if (err) return <div className="mt-5"><Alert>{err}</Alert></div>;
  if (!qs) return <div className="mt-8 flex justify-center"><Spinner className="text-brand" /></div>;
  if (!qs.length) return <div className="mt-6"><Alert kind="info">Одоогоор асуулт алга. Админ удахгүй нэмнэ.</Alert></div>;
  if (i >= qs.length) return (
    <div className="card mt-5 text-center">
      <div className="text-4xl font-black text-brand">{score}/{qs.length}</div>
      <p className="mt-2 font-bold">Зөв хариулт</p>
      <button className="btn-primary mt-5" onClick={load}>Шинэ асуултууд</button>
    </div>
  );
  const q = qs[i];
  return (
    <div className="mt-5">
      <div className="flex justify-between text-sm font-bold text-ink-soft"><span>{i + 1}/{qs.length}</span>{q.answered && <span>Өмнө нь хариулсан · XP өгөхгүй</span>}</div>
      <div className="mt-3 text-xl font-black leading-snug">{q.question}</div>
      <div className="mt-5 grid gap-3">
        {q.options.map((o, k) => {
          const cls = res ? (k === res.answer ? 'border-ok bg-ok-soft' : k === choice ? 'border-bad bg-bad-soft' : 'border-line opacity-60') : 'border-line hover:border-brand';
          return <button key={k} disabled={!!res || choice !== null} onClick={() => answer(k)} className={'rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left font-bold transition ' + cls}>{o}</button>;
        })}
      </div>
      {res && (
        <div className={'mt-5 rounded-2xl p-4 ' + (res.correct ? 'bg-ok-soft' : 'bg-bad-soft')}>
          <div className={'font-black ' + (res.correct ? 'text-ok' : 'text-bad')}>{res.correct ? `Зөв!${res.xp ? ' +' + res.xp + ' XP' : ''}` : 'Буруу'}</div>
          {res.explanation && <p className="mt-1 text-sm">{res.explanation}</p>}
          <button className="btn-primary mt-4 w-full" onClick={() => { setI(i + 1); setRes(null); setChoice(null); }}>Дараах</button>
        </div>
      )}
    </div>
  );
}

function Ask() {
  const { profile } = useProfile();
  const [kind, setKind] = useState<Message['kind']>('question');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ k: 'ok' | 'bad'; t: string } | null>(null);
  const list = useAsync(async () => {
    const { data, error } = await getSupabase().from('messages').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(50);
    if (error) throw error;
    return data as Message[];
  }, [profile.id]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (body.trim().length < 3) return;
    setBusy(true); setMsg(null);
    const { error } = await getSupabase().from('messages').insert({ kind, body: body.trim().slice(0, 2000) });
    if (error) setMsg({ k: 'bad', t: mnError(error) });
    else { setBody(''); setMsg({ k: 'ok', t: 'Илгээлээ! Хариу ирэхэд энд харагдана.' }); list.reload(); }
    setBusy(false);
  }

  return (
    <div className="mt-5">
      <form onSubmit={send} className="card space-y-3">
        <div><label className="label" htmlFor="kind">Төрөл</label>
          <select id="kind" className="input" value={kind} onChange={(e) => setKind(e.target.value as Message['kind'])}>{KINDS.map((k) => <option key={k.v} value={k.v}>{k.t}</option>)}</select></div>
        <div><label className="label" htmlFor="body">{kind === 'trivia' ? 'Асуулт ба зөв хариулт' : 'Мессеж'}</label>
          <textarea id="body" className="input min-h-[120px]" maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)}
            placeholder={kind === 'trivia' ? 'Жишээ: Германы хамгийн урт гол аль вэ? Хариулт: Rhein' : 'Жишээ: “denn” ба “weil” ямар ялгаатай вэ?'} /></div>
        {msg && <Alert kind={msg.k}>{msg.t}</Alert>}
        <button className="btn-primary w-full" disabled={busy || body.trim().length < 3}>{busy ? <Spinner /> : <><Send className="h-4 w-4" /> Илгээх</>}</button>
      </form>
      <h2 className="h2 mt-8">Миний илгээсэн</h2>
      {list.loading && <div className="mt-4 flex justify-center"><Spinner className="text-brand" /></div>}
      {list.data?.length === 0 && <p className="mt-2 text-sm text-ink-soft">Одоогоор илгээсэн зүйл алга.</p>}
      <div className="mt-3 space-y-3">
        {list.data?.map((m) => (
          <div key={m.id} className="rounded-2xl border-2 border-line p-4">
            <div className="flex items-center justify-between text-xs font-bold text-ink-faint">
              <span>{KINDS.find((k) => k.v === m.kind)?.t}</span>
              <span className={m.status === 'open' ? 'text-amber-600' : 'text-ok'}>{m.status === 'open' ? 'Хүлээгдэж буй' : 'Хариулсан'}</span>
            </div>
            <p className="mt-1 whitespace-pre-wrap font-bold">{m.body}</p>
            {m.reply && <div className="mt-3 flex gap-2 rounded-xl bg-brand-soft p-3 text-sm"><MessageCircleQuestion className="h-5 w-5 shrink-0 text-brand" /><p className="whitespace-pre-wrap">{m.reply}</p></div>}
          </div>
        ))}
      </div>
    </div>
  );
}
