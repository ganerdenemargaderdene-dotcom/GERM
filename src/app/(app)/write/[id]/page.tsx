'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Sparkles, TriangleAlert, Volume2 } from 'lucide-react';
import { REQ_LABEL, WRITING_BY_ID } from '@/content/writing';
import { LESSON_BY_ID, lessonLabel } from '@/content';
import { useProfile } from '@/components/ProfileProvider';
import { Alert, Spinner } from '@/components/ui';
import { MIN_PASS_CHARS, checkWriting, type CheckResult } from '@/lib/writing-check';
import { getSupabase } from '@/lib/supabase/client';
import { mnError } from '@/lib/errors';
import { speak } from '@/lib/text';
import type { Profile } from '@/lib/types';

type AiFeedback = { corrected: string; mistakes: { wrong: string; right: string; why: string }[]; praise: string; tip: string; score: number };
type History = { id: number; body: string; feedback: { ai?: AiFeedback | null } | null; created_at: string };
const UML = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü', '„', '“'];
const DRAFT = (id: string) => 'dw-draft-' + id;

export default function WriteTask({ params }: { params: { id: string } }) {
  const task = WRITING_BY_ID[params.id];
  const { profile, setProfile } = useProfile();
  const [text, setText] = useState('');
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [ai, setAi] = useState<AiFeedback | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [passed, setPassed] = useState<boolean | null>(null);
  const [showModel, setShowModel] = useState(false);
  const [history, setHistory] = useState<History[]>([]);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!task) return;
    try { const d = localStorage.getItem(DRAFT(task.id)); if (d) setText(d); } catch { /* хувийн цонх */ }
    getSupabase().from('writings').select('id,body,feedback,created_at').eq('user_id', profile.id).eq('task_id', task.id).order('created_at', { ascending: false }).limit(5)
      .then(({ data }) => setHistory((data ?? []) as History[]));
  }, [task, profile.id]);

  if (!task) return <div><Alert>Даалгавар олдсонгүй.</Alert><Link href="/write" className="btn-ghost mt-4">Буцах</Link></div>;
  const lesson = LESSON_BY_ID[task.lesson];

  function onChange(v: string) {
    setText(v); setCheck(null); setSaved(null);
    try { localStorage.setItem(DRAFT(task.id), v); } catch { /* ignore */ }
  }

  async function submit() {
    const t = text.trim();
    if (t.length < 20) { setErr('Хамгийн багадаа 20 тэмдэгт бичнэ үү.'); return; }
    setBusy(true); setErr(null); setAi(null); setAiNote(null); setSaved(null); setPassed(null);
    const local = checkWriting(t, task.req);
    setCheck(local);
    try {
      const res = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId: task.id, text: t }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Сервер алдаа өглөө.');
      if (j.ai) setAi(j.ai as AiFeedback);
      if (j.aiNote) setAiNote(j.aiNote);
      setPassed(!!j.passed);
      if (j.profile) {
        const p = j.profile as Profile;
        setSaved(p.xp > profile.xp ? `Хадгалагдлаа · +${p.xp - profile.xp} XP` : 'Хадгалагдлаа');
        setProfile(p);
      }
      try { localStorage.removeItem(DRAFT(task.id)); } catch { /* ignore */ }
      setHistory((h) => [{ id: Date.now(), body: t, feedback: { ai: j.ai ?? null }, created_at: new Date().toISOString() }, ...h].slice(0, 5));
    } catch (e) { setErr(mnError(e)); }
    setBusy(false);
  }

  const okN = check?.req.filter((r) => r.ok).length ?? 0;

  return (
    <div>
      <Link href="/write" className="inline-flex items-center gap-1 text-sm font-bold text-ink-soft"><ArrowLeft className="h-4 w-4" /> Бүх даалгавар</Link>
      <div className="mt-3 text-xs font-extrabold uppercase tracking-wide text-brand">{lesson.book} · {lessonLabel(lesson)} · {lesson.title}</div>
      <h1 className="h1 mt-1">{task.title}</h1>
      <div className="card mt-4 bg-brand-soft/50">
        <p className="font-bold">{task.de}</p>
        <p className="mt-1 text-sm text-ink-soft">{task.mn}</p>
        <p className="mt-2 text-xs font-bold text-brand">Бүлэг дуусгахад: доорх бүх шаардлага + {MIN_PASS_CHARS}+ тэмдэгт</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{task.req.map((k) => { const r = check?.req.find((x) => x.key === k); return (
          <span key={k} className={'chip text-xs ' + (r ? (r.ok ? 'border-ok/40 bg-ok-soft text-ok' : 'border-bad/40 bg-bad-soft text-bad') : '')}>{r ? (r.ok ? '✓ ' : '✗ ') : ''}{REQ_LABEL[k]}</span>); })}</div>
      </div>

      <label htmlFor="txt" className="sr-only">Бичвэр</label>
      <textarea id="txt" ref={ta} value={text} onChange={(e) => onChange(e.target.value)} spellCheck={false} rows={9} maxLength={3000}
        placeholder="Энд Германаар бич…" className="input mt-4 min-h-[220px] resize-y text-[17px] leading-relaxed" />
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {UML.map((c) => (
          <button key={c} onMouseDown={(e) => e.preventDefault()} className="rounded-xl border-2 border-line px-3 py-1.5 font-black" onClick={() => {
            const el = ta.current; if (!el) return;
            const p = el.selectionStart; const nv = text.slice(0, p) + c + text.slice(el.selectionEnd);
            onChange(nv); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(p + 1, p + 1); });
          }}>{c}</button>
        ))}
        <span className="ml-auto text-xs font-bold text-ink-faint">{text.length}/3000</span>
      </div>
      {err && <div className="mt-3"><Alert>{err}</Alert></div>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn-primary flex-1" disabled={busy || text.trim().length < 20} onClick={submit}>{busy ? <><Spinner /> Шалгаж байна…</> : 'Шалгах ба хадгалах'}</button>
        <button className="btn-ghost" onClick={() => setShowModel((s) => !s)}>{showModel ? 'Загвар нуух' : 'Загвар харах'}</button>
      </div>
      {saved && <div className="mt-3"><Alert kind="ok">{saved}</Alert></div>}
      {passed === true && (
        <div className="mt-3 rounded-2xl border-2 border-ok/40 bg-ok-soft p-4 font-bold text-ok">
          Бүх шаардлага хангагдлаа — {lessonLabel(lesson)} бүлгийн бичих хэсэг дууслаа.
          <Link href="/learn" className="btn-primary mt-3 w-full">Сурах руу буцах</Link>
        </div>
      )}
      {passed === false && <div className="mt-3"><Alert>Бичвэр хадгалагдсан ч бүлэг дуусахгүй: бүх шаардлагыг хангаж, {MIN_PASS_CHARS}+ тэмдэгт бичих хэрэгтэй. Засаад дахин илгээгээрэй.</Alert></div>}

      {check && (
        <div className="card mt-6">
          <h2 className="h2">Шаардлага {okN}/{check.req.length} · {check.sentences} өгүүлбэр</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {check.req.map((r) => <li key={r.key} className={'flex items-center gap-2 font-bold ' + (r.ok ? 'text-ok' : 'text-bad')}>{r.ok ? <Check className="h-4 w-4" /> : <TriangleAlert className="h-4 w-4" />}{r.ok ? '' : 'Дутуу: '}{r.label}</li>)}
          </ul>
          <h2 className="h2 mt-5">Түгээмэл алдааны шалгалт</h2>
          {check.traps.length ? (
            <ul className="mt-2 space-y-2 text-sm">{check.traps.map((t, k) => <li key={k} className="rounded-xl bg-bad-soft px-3 py-2 font-bold text-bad">{t}</li>)}</ul>
          ) : <p className="mt-2 text-sm font-bold text-ok">Түгээмэл алдаа илэрсэнгүй.</p>}
        </div>
      )}

      {ai && (
        <div className="card mt-4 border-brand/40">
          <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-brand" /><h2 className="h2">Багшийн засвар</h2><span className="chip ml-auto">{ai.score}/10</span></div>
          {ai.praise && <p className="mt-2 font-bold text-ok">{ai.praise}</p>}
          {ai.mistakes?.length > 0 && (
            <ul className="mt-3 space-y-2 text-sm">
              {ai.mistakes.map((m, k) => (
                <li key={k} className="rounded-xl border-2 border-line p-3">
                  <div><s className="text-bad">{m.wrong}</s> → <b className="text-ok">{m.right}</b></div>
                  <div className="mt-0.5 text-ink-soft">{m.why}</div>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-4 font-black">Зассан хувилбар</h3>
          <p className="mt-1 rounded-xl bg-ok-soft p-3 leading-relaxed">{ai.corrected}</p>
          {ai.tip && <p className="mt-3 text-sm"><b>Зөвлөгөө:</b> {ai.tip}</p>}
        </div>
      )}
      {aiNote && <p className="mt-3 text-sm text-ink-soft">{aiNote}</p>}

      {showModel && (
        <div className="card mt-4">
          <div className="flex items-center gap-2"><h2 className="h2">Загвар хариулт</h2><button onClick={() => speak(task.model)} className="text-ink-soft" aria-label="Сонсох"><Volume2 className="h-5 w-5" /></button></div>
          <p className="mt-2 leading-relaxed">{task.model}</p>
          <p className="mt-2 text-xs text-ink-faint">Нэр, газрыг өөрийнхөөрөө солиорой. Бүтцийг нь ашигла.</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-8">
          <h2 className="h2">Миний өмнөх бичвэрүүд</h2>
          <div className="mt-2 space-y-2">{history.map((h) => (
            <details key={h.id} className="rounded-2xl border-2 border-line p-3 text-sm">
              <summary className="cursor-pointer font-bold">{new Date(h.created_at).toLocaleString('mn-MN')}</summary>
              <p className="mt-2 whitespace-pre-wrap">{h.body}</p>
              {h.feedback?.ai?.corrected && <p className="mt-2 rounded-xl bg-ok-soft p-2"><b>Засвар:</b> {h.feedback.ai.corrected}</p>}
            </details>
          ))}</div>
        </div>
      )}
    </div>
  );
}
