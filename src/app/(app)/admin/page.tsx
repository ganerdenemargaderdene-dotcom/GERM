'use client';
import { useState } from 'react';
import { Ban, Check, Pencil, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { ITEM_BY_ID, LESSON_BY_ID, lessonLabel } from '@/content';
import { WRITING_BY_ID } from '@/content/writing';
import { questionText, rightText } from '@/components/Player';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { useAsync } from '@/lib/useAsync';
import { liveStreak } from '@/lib/dates';
import { rankFor } from '@/lib/ranks';
import type { Message, Profile, Trivia } from '@/lib/types';

const TABS = [
  { k: 'stats', t: 'Тойм' }, { k: 'msgs', t: 'Мессеж' }, { k: 'trivia', t: 'Германы асуулт' },
  { k: 'users', t: 'Хэрэглэгч' }, { k: 'writings', t: 'Бичвэр' }, { k: 'settings', t: 'Тохиргоо' },
] as const;
type Tab = (typeof TABS)[number]['k'];

export default function Admin() {
  const { profile } = useProfile();
  const [tab, setTab] = useState<Tab>('stats');
  if (profile.role !== 'admin') return <Alert>Энэ хэсэг зөвхөн админд.</Alert>;
  return (
    <div>
      <h1 className="h1">Админ самбар</h1>
      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => <button key={t.k} onClick={() => setTab(t.k)} className={'chip shrink-0 ' + (tab === t.k ? 'border-brand bg-brand text-white' : '')}>{t.t}</button>)}
      </div>
      <div className="mt-5">
        {tab === 'stats' && <Stats />}
        {tab === 'msgs' && <Messages />}
        {tab === 'trivia' && <TriviaAdmin />}
        {tab === 'users' && <Users />}
        {tab === 'writings' && <Writings />}
        {tab === 'settings' && <Settings />}
      </div>
    </div>
  );
}

function Stats() {
  const q = useAsync(async () => {
    const sb = getSupabase();
    const [s, h] = await Promise.all([sb.rpc('admin_stats'), sb.rpc('admin_hard_items', { p_limit: 20 })]);
    if (s.error) throw s.error;
    return { s: s.data as Record<string, number>, hard: (h.data ?? []) as { item_id: string; wrong: number; learners: number }[] };
  }, []);
  if (q.loading) return <Spinner className="text-brand" />;
  if (q.error) return <Alert>{q.error}</Alert>;
  const s = q.data!.s;
  const tiles: [string, number][] = [['Хэрэглэгч', s.users], ['Өнөөдөр идэвхтэй', s.active_today], ['7 хоногт идэвхтэй', s.active_week], ['Хариугүй мессеж', s.open_messages], ['Нийт хичээл', s.lessons_done], ['Бичвэр', s.writings], ['Германы асуулт', s.trivia]];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{tiles.map(([k, v]) => <div key={k} className="card p-4"><div className="text-2xl font-black">{v}</div><div className="text-xs font-bold text-ink-soft">{k}</div></div>)}</div>
      <h2 className="h2 mt-8">Хамгийн их алддаг асуултууд (бүх сурагч)</h2>
      <p className="text-sm text-ink-soft">Хичээл дээр эдгээрийг онцлон тайлбарлаарай.</p>
      <div className="mt-3 space-y-2">
        {q.data!.hard.filter((h) => ITEM_BY_ID[h.item_id] && h.wrong > 0).map((h) => {
          const it = ITEM_BY_ID[h.item_id];
          return (
            <div key={h.item_id} className="rounded-2xl border-2 border-line p-3 text-sm">
              <div className="flex justify-between gap-2"><span className="font-bold">{questionText(it)}</span><span className="shrink-0 font-black text-bad">×{h.wrong} · {h.learners} хүн</span></div>
              <div className="text-ink-soft">{lessonLabel(LESSON_BY_ID[it.lesson])} → <b className="text-ink">{rightText(it)}</b></div>
            </div>
          );
        })}
        {q.data!.hard.length === 0 && <p className="text-sm text-ink-soft">Одоогоор өгөгдөл алга.</p>}
      </div>
    </div>
  );
}

type MsgRow = Message & { profiles: { email: string; display_name: string } | null };
function Messages() {
  const [filter, setFilter] = useState<'open' | 'all'>('open');
  const q = useAsync(async () => {
    let req = getSupabase().from('messages').select('*, profiles(email, display_name)').order('created_at', { ascending: false }).limit(100);
    if (filter === 'open') req = req.eq('status', 'open');
    const { data, error } = await req;
    if (error) throw error;
    return data as MsgRow[];
  }, [filter]);
  return (
    <div>
      <div className="flex gap-2">{(['open', 'all'] as const).map((f) => <button key={f} className={'chip ' + (filter === f ? 'border-brand text-brand' : '')} onClick={() => setFilter(f)}>{f === 'open' ? 'Хариугүй' : 'Бүгд'}</button>)}</div>
      {q.loading && <div className="mt-4"><Spinner className="text-brand" /></div>}
      {q.error && <Alert>{q.error}</Alert>}
      <div className="mt-4 space-y-3">
        {q.data?.length === 0 && <p className="text-sm text-ink-soft">Мессеж алга.</p>}
        {q.data?.map((m) => <MsgCard key={m.id} m={m} onDone={q.reload} />)}
      </div>
    </div>
  );
}
function MsgCard({ m, onDone }: { m: MsgRow; onDone: () => void }) {
  const [reply, setReply] = useState(m.reply ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function save(status: Message['status']) {
    setBusy(true); setErr(null);
    const { error } = await getSupabase().rpc('admin_reply', { p_id: m.id, p_reply: reply, p_status: status });
    setBusy(false);
    if (error) return setErr(mnError(error));
    onDone();
  }
  async function del() {
    const { error } = await getSupabase().from('messages').delete().eq('id', m.id);
    if (error) return setErr(mnError(error));
    onDone();
  }
  return (
    <div className="rounded-2xl border-2 border-line p-4">
      <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-ink-faint">
        <span>{m.profiles?.display_name} · {m.profiles?.email}</span>
        <span>{m.kind === 'trivia' ? 'Асуултын санал' : m.kind === 'feedback' ? 'Санал' : 'Асуулт'} · {new Date(m.created_at).toLocaleString('mn-MN')}</span>
      </div>
      <p className="mt-2 whitespace-pre-wrap font-bold">{m.body}</p>
      <label className="sr-only" htmlFor={'r' + m.id}>Хариу</label>
      <textarea id={'r' + m.id} className="input mt-3 min-h-[80px] text-sm" placeholder="Хариу бичих…" value={reply} onChange={(e) => setReply(e.target.value)} maxLength={2000} />
      {err && <div className="mt-2"><Alert>{err}</Alert></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-primary px-4 py-2 text-sm" disabled={busy || !reply.trim()} onClick={() => save('answered')}>Хариулах</button>
        <button className="btn-ghost px-4 py-2 text-sm" disabled={busy} onClick={() => save('closed')}>Хаах</button>
        <button className="btn-ghost px-4 py-2 text-sm text-bad" onClick={del}><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

const EMPTY = { question: '', options: ['', '', '', ''], answer: 0, explanation: '' };
function TriviaAdmin() {
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('trivia').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    return data as Trivia[];
  }, []);
  const [form, setForm] = useState<{ id?: number; question: string; options: string[]; answer: number; explanation: string }>(EMPTY);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const opts = form.options.map((o) => o.trim()).filter(Boolean);
    const correct = form.options[form.answer]?.trim();
    if (form.question.trim().length < 3) return setErr('Асуулт хэт богино.');
    if (opts.length < 2) return setErr('Хамгийн багадаа 2 хариулт.');
    if (!correct) return setErr('Зөв хариултыг сонгож, бөглөнө үү.');
    setBusy(true); setErr(null);
    const row = { question: form.question.trim(), options: opts, answer: opts.indexOf(correct), explanation: form.explanation.trim() };
    const sb = getSupabase();
    const { error } = form.id ? await sb.from('trivia').update(row).eq('id', form.id) : await sb.from('trivia').insert(row);
    setBusy(false);
    if (error) return setErr(mnError(error));
    setForm(EMPTY); q.reload();
  }
  async function toggle(t: Trivia) {
    const { error } = await getSupabase().from('trivia').update({ active: !t.active }).eq('id', t.id);
    if (error) return setErr(mnError(error));
    q.reload();
  }
  async function del(t: Trivia) {
    const { error } = await getSupabase().from('trivia').delete().eq('id', t.id);
    if (error) return setErr(mnError(error));
    q.reload();
  }

  return (
    <div>
      <form onSubmit={save} className="card space-y-3">
        <div className="font-black">{form.id ? 'Асуулт засах' : 'Шинэ асуулт нэмэх'}</div>
        <div><label className="label" htmlFor="tq">Асуулт</label><input id="tq" className="input" value={form.question} maxLength={500} onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
        <div className="grid gap-2 sm:grid-cols-2">
          {form.options.map((o, k) => (
            <label key={k} className={'flex items-center gap-2 rounded-2xl border-2 p-2 ' + (form.answer === k ? 'border-ok bg-ok-soft' : 'border-line')}>
              <input type="radio" name="ans" checked={form.answer === k} onChange={() => setForm({ ...form, answer: k })} className="h-4 w-4 accent-[#2EA44F]" aria-label={`Зөв хариулт ${k + 1}`} />
              <input className="min-w-0 flex-1 bg-transparent font-bold outline-none" placeholder={`Хариулт ${k + 1}${k > 1 ? ' (заавал биш)' : ''}`} value={o} maxLength={200}
                onChange={(e) => setForm({ ...form, options: form.options.map((x, j) => (j === k ? e.target.value : x)) })} />
            </label>
          ))}
        </div>
        <p className="text-xs text-ink-faint">Ногоон дугуйгаар зөв хариултыг тэмдэглэ.</p>
        <div><label className="label" htmlFor="te">Тайлбар (хариулсны дараа харагдана)</label><input id="te" className="input" value={form.explanation} maxLength={500} onChange={(e) => setForm({ ...form, explanation: e.target.value })} /></div>
        {err && <Alert>{err}</Alert>}
        <div className="flex gap-2">
          <button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : form.id ? 'Хадгалах' : 'Нэмэх'}</button>
          {form.id && <button type="button" className="btn-ghost" onClick={() => setForm(EMPTY)}>Болих</button>}
        </div>
      </form>
      {q.loading && <div className="mt-4"><Spinner className="text-brand" /></div>}
      <div className="mt-5 space-y-2">
        {q.data?.map((t) => (
          <div key={t.id} className={'rounded-2xl border-2 border-line p-3 text-sm ' + (t.active ? '' : 'opacity-50')}>
            <div className="font-bold">{t.question}</div>
            <div className="mt-1 text-ink-soft">{t.options.map((o, k) => <span key={k} className={k === t.answer ? 'font-black text-ok' : ''}>{o}{k < t.options.length - 1 ? ' · ' : ''}</span>)}</div>
            <div className="mt-2 flex gap-3 text-xs font-black">
              <button className="flex items-center gap-1 text-brand" onClick={() => setForm({ id: t.id, question: t.question, options: [...t.options, '', '', ''].slice(0, 4), answer: t.answer, explanation: t.explanation })}><Pencil className="h-3.5 w-3.5" /> Засах</button>
              <button className="text-ink-soft" onClick={() => toggle(t)}>{t.active ? 'Нуух' : 'Идэвхжүүлэх'}</button>
              <button className="text-bad" onClick={() => del(t)}>Устгах</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Users() {
  const { profile: me } = useProfile();
  const [search, setSearch] = useState('');
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('profiles').select('*').order('xp', { ascending: false }).limit(1000);
    if (error) throw error;
    return data as Profile[];
  }, []);
  const [err, setErr] = useState<string | null>(null);
  async function set(u: Profile, banned: boolean, role: Profile['role']) {
    const { error } = await getSupabase().rpc('admin_set_user', { p_uid: u.id, p_banned: banned, p_role: role });
    if (error) return setErr(mnError(error));
    q.reload();
  }
  const list = (q.data ?? []).filter((u) => !search || (u.email + ' ' + u.display_name).toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div className="relative"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
        <label htmlFor="us" className="sr-only">Хайх</label>
        <input id="us" className="input pl-10" placeholder="Имэйл эсвэл нэрээр хайх" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      {err && <div className="mt-3"><Alert>{err}</Alert></div>}
      {q.loading && <div className="mt-4"><Spinner className="text-brand" /></div>}
      <p className="mt-3 text-xs text-ink-faint">Нууц үг хэнд ч харагдахгүй (Supabase шифрлэж хадгална). Хэрэглэгч нууц үгээ мартвал сургуулийн имэйлээр өөрөө сэргээнэ.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-xs uppercase text-ink-faint"><th className="p-2">Хэрэглэгч</th><th className="p-2">Цол</th><th className="p-2">XP</th><th className="p-2">Streak</th><th className="p-2">Сүүлд</th><th className="p-2"></th></tr></thead>
          <tbody>
            {list.map((u) => {
              const r = rankFor(u.xp, u.rank_floor);
              return (
                <tr key={u.id} className={'border-t-2 border-line ' + (u.banned ? 'opacity-50' : '')}>
                  <td className="p-2"><div className="font-bold">{u.display_name} {u.role === 'admin' && <span className="chip ml-1 px-2 py-0 text-[10px] text-brand">admin</span>}</div><div className="text-xs text-ink-soft">{u.email}</div></td>
                  <td className="p-2 font-bold">{r.rank.de} {'★'.repeat(r.stars)}</td>
                  <td className="p-2 font-black tabular-nums">{u.xp}</td>
                  <td className="p-2 tabular-nums">{liveStreak(u.streak, u.last_active)}</td>
                  <td className="p-2 text-xs">{u.last_active ?? '—'}</td>
                  <td className="p-2">
                    {u.id !== me.id && (
                      <div className="flex gap-1">
                        <button title={u.banned ? 'Нээх' : 'Хаах'} className={'rounded-lg border-2 p-1.5 ' + (u.banned ? 'border-ok text-ok' : 'border-line text-bad')} onClick={() => set(u, !u.banned, u.role)}>{u.banned ? <Check className="h-4 w-4" /> : <Ban className="h-4 w-4" />}</button>
                        <button title={u.role === 'admin' ? 'Админ эрх хасах' : 'Админ болгох'} className={'rounded-lg border-2 p-1.5 ' + (u.role === 'admin' ? 'border-brand text-brand' : 'border-line text-ink-faint')} onClick={() => set(u, u.banned, u.role === 'admin' ? 'student' : 'admin')}><ShieldCheck className="h-4 w-4" /></button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type WRow = { id: number; task_id: string; body: string; created_at: string; ai_used: boolean; feedback: { ai?: { score?: number } | null } | null; profiles: { email: string; display_name: string } | null };
function Writings() {
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('writings').select('id,task_id,body,created_at,ai_used,feedback,profiles(email,display_name)').order('created_at', { ascending: false }).limit(60);
    if (error) throw error;
    return data as unknown as WRow[];
  }, []);
  if (q.loading) return <Spinner className="text-brand" />;
  if (q.error) return <Alert>{q.error}</Alert>;
  return (
    <div className="space-y-2">
      {q.data?.length === 0 && <p className="text-sm text-ink-soft">Бичвэр алга.</p>}
      {q.data?.map((w) => (
        <details key={w.id} className="rounded-2xl border-2 border-line p-3 text-sm">
          <summary className="cursor-pointer"><b>{WRITING_BY_ID[w.task_id]?.title ?? w.task_id}</b> · {w.profiles?.display_name} · {new Date(w.created_at).toLocaleString('mn-MN')}{w.feedback?.ai?.score !== undefined ? ` · ${w.feedback.ai.score}/10` : ''}</summary>
          <p className="mt-2 whitespace-pre-wrap">{w.body}</p>
        </details>
      ))}
    </div>
  );
}

function Settings() {
  const q = useAsync(async () => {
    const { data, error } = await getSupabase().from('app_settings').select('allowed_domains').eq('id', 1).single();
    if (error) throw error;
    return (data.allowed_domains as string[]).join(', ');
  }, []);
  const [val, setVal] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ k: 'ok' | 'bad'; t: string } | null>(null);
  const v = val ?? q.data ?? '';
  async function save() {
    const list = v.split(/[\s,;]+/).map((d) => d.trim().toLowerCase().replace(/^@/, '')).filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d));
    if (!list.length) return setMsg({ k: 'bad', t: 'Хамгийн багадаа нэг зөв домэйн оруулна уу (жишээ: num.edu.mn).' });
    const { error } = await getSupabase().from('app_settings').update({ allowed_domains: list, updated_at: new Date().toISOString() }).eq('id', 1);
    if (error) return setMsg({ k: 'bad', t: mnError(error) });
    setVal(list.join(', ')); setMsg({ k: 'ok', t: 'Хадгалагдлаа.' });
  }
  return (
    <div className="card space-y-3">
      <div className="font-black">Бүртгүүлэх боломжтой имэйлийн домэйн</div>
      <p className="text-sm text-ink-soft">Таслалаар тусгаарла. Дэд домэйн автоматаар зөвшөөрөгдөнө (num.edu.mn → stud.num.edu.mn ч орно).</p>
      <label htmlFor="dom" className="sr-only">Домэйн</label>
      <input id="dom" className="input" value={v} onChange={(e) => setVal(e.target.value)} />
      {msg && <Alert kind={msg.k}>{msg.t}</Alert>}
      <button className="btn-primary" onClick={save}>Хадгалах</button>
    </div>
  );
}
