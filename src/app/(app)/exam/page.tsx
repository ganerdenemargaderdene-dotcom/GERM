'use client';
import Link from 'next/link';
import { useState } from 'react';
import { LESSONS, lessonLabel } from '@/content';

const PRESETS = [
  { t: 'A1.1 бүтэн (L1–12)', from: 'L01', to: 'L12' },
  { t: 'L1–8', from: 'L01', to: 'L08' },
  { t: 'L9–15', from: 'L09', to: 'L15' },
  { t: 'A1.2 бүтэн (L13–24)', from: 'L13', to: 'L24' },
];

export default function Exam() {
  const [from, setFrom] = useState('L09');
  const [to, setTo] = useState('L15');
  const [n, setN] = useState(25);
  const fi = LESSONS.findIndex((l) => l.id === from);
  const ti = LESSONS.findIndex((l) => l.id === to);
  const ok = ti >= fi;
  return (
    <div>
      <h1 className="h1">Шалгалтын симуляц</h1>
      <p className="mt-1 text-ink-soft">Хугацаатай тест. Хариу нь төгсгөлд гарна — жинхэнэ шалгалт шиг. Асуулт бүрт 1 минут.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {PRESETS.map((p) => <button key={p.t} className="chip hover:border-brand" onClick={() => { setFrom(p.from); setTo(p.to); }}>{p.t}</button>)}
      </div>
      <div className="card mt-5 grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="from">Эхлэх бүлэг</label>
          <select id="from" className="input" value={from} onChange={(e) => setFrom(e.target.value)}>{LESSONS.map((l) => <option key={l.id} value={l.id}>{lessonLabel(l)} · {l.title}</option>)}</select></div>
        <div><label className="label" htmlFor="to">Дуусах бүлэг</label>
          <select id="to" className="input" value={to} onChange={(e) => setTo(e.target.value)}>{LESSONS.map((l) => <option key={l.id} value={l.id}>{lessonLabel(l)} · {l.title}</option>)}</select></div>
        <div><label className="label" htmlFor="n">Асуултын тоо</label>
          <select id="n" className="input" value={n} onChange={(e) => setN(Number(e.target.value))}>{[10, 20, 25, 30, 40].map((x) => <option key={x} value={x}>{x} асуулт · {x} мин</option>)}</select></div>
      </div>
      {!ok && <p className="mt-3 text-sm font-bold text-bad">Дуусах бүлэг эхлэх бүлгээс хойш байх ёстой.</p>}
      <Link href={`/play?mode=exam&from=${from}&to=${to}&n=${n}`} className={'btn-primary mt-5 w-full ' + (ok ? '' : 'pointer-events-none opacity-40')}>Шалгалт эхлэх</Link>
    </div>
  );
}
