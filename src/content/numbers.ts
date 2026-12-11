import type { Fill, Item, MC, Num } from './types';
import { shuffle } from '@/lib/text';

const ON = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function u100(n: number): string {
  if (n < 20) return ON[n];
  const u = n % 10, t = Math.floor(n / 10);
  return u ? (u === 1 ? 'ein' : ON[u]) + 'und' + TN[t] : TN[t];
}
function u1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100;
  return (h ? (h === 1 ? 'ein' : ON[h]) + 'hundert' : '') + (r ? u100(r) : '');
}
export function words(n: number): string {
  if (n === 0) return 'null';
  const th = Math.floor(n / 1000), r = n % 1000;
  return (th ? (th === 1 ? 'ein' : u1000(th)) + 'tausend' : '') + (r ? u1000(r) : '');
}
const squash = (s: string) => s.toLowerCase().replace(/ß/g, 'ss').replace(/[\s\-.,]/g, '');
export function numOk(input: string, n: number): boolean {
  const w = squash(words(n));
  const v = squash(input);
  const alts = [w, w.replace(/^einhundert/, 'hundert'), w.replace(/^eintausend/, 'tausend'), w.replace(/^eintausend/, 'tausend').replace(/einhundert/, 'hundert')];
  return alts.includes(v);
}
const HW = (h: number) => {
  const x = h % 12 || 12;
  return x === 1 ? 'eins' : ON[x];
};
export function inoff(h: number, m: number): string[] {
  const H = HW(h), N = HW(h + 1);
  switch (m) {
    case 0: return [(h % 12 || 12) === 1 ? 'ein Uhr' : H + ' Uhr', H];
    case 5: return ['fünf nach ' + H];
    case 10: return ['zehn nach ' + H];
    case 15: return ['Viertel nach ' + H];
    case 20: return ['zwanzig nach ' + H, 'zehn vor halb ' + N];
    case 25: return ['fünf vor halb ' + N];
    case 30: return ['halb ' + N];
    case 35: return ['fünf nach halb ' + N];
    case 40: return ['zwanzig vor ' + N, 'zehn nach halb ' + N];
    case 45: return ['Viertel vor ' + N];
    case 50: return ['zehn vor ' + N];
    default: return ['fünf vor ' + N];
  }
}
export function off(h: number, m: number): string {
  return (h === 1 ? 'ein' : words(h)) + ' Uhr' + (m ? ' ' + words(m) : '');
}
const pad = (n: number) => String(n).padStart(2, '0');
function timeExpl(h: number, m: number): string {
  if (m === 30) return 'halb + ДАРААГИЙН цаг: ' + pad(h) + ':30 = halb ' + HW(h + 1) + '. "vor/nach" хэрэггүй.';
  if (m > 30 && m !== 35) return 'vor = дутуу: дараагийн цаг (' + HW(h + 1) + ') хүртэл ' + (60 - m) + ' минут.';
  if (m === 25 || m === 35) return 'halb ' + HW(h + 1) + '-аас 5 минут ' + (m === 25 ? 'өмнө' : 'хойш') + '.';
  if (m === 0) return 'Бүтэн цаг: ' + HW(h) + ' Uhr.';
  return 'nach = өнгөрсөн: ' + HW(h) + ' цагаас ' + m + ' минут өнгөрсөн.';
}
let counter = 0;
/** Цаг ба тооны санамсаргүй дасгал. id нь "gen-" эхтэй тул явцад хадгалагдахгүй. */
export function genTimeOrNumber(): Item {
  const kind = Math.random();
  const h = 1 + Math.floor(Math.random() * 23);
  const m = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)];
  const id = 'gen-' + Date.now().toString(36) + '-' + counter++;
  if (kind < 0.45) {
    const body: Fill = { t: 'fill', q: 'Es ist ' + pad(h) + ':' + pad(m) + ' Uhr. → Es ist ___. (inoffiziell)', a: [inoff(h, m)], e: timeExpl(h, m), wide: true };
    return { ...body, id, lesson: 'gen' };
  }
  if (kind < 0.75) {
    const h12 = h % 12 || 12;
    const phrase = inoff(h12, m)[0];
    const fmt = (H: number, M: number) => (((H - 1 + 12) % 12) + 1) + ':' + pad(M);
    const correct = fmt(h12, m);
    const opts = [correct];
    [fmt(h12 + 1, m), fmt(h12 - 1, m), fmt(h12, (60 - m) % 60), fmt(h12 + 1, (60 - m) % 60), fmt(h12 - 1, (m + 30) % 60), fmt(h12 + 2, m)].forEach((c) => {
      if (!opts.includes(c) && opts.length < 4) opts.push(c);
    });
    const o = shuffle(opts);
    const body: MC = { t: 'mc', q: '„Es ist ' + phrase + '.“ Хэдэн цаг вэ?', o, a: o.indexOf(correct), e: timeExpl(h12, m) };
    return { ...body, id, lesson: 'gen' };
  }
  if (kind < 0.88) {
    const body: Fill = { t: 'fill', q: pad(h) + ':' + pad(m) + ' Uhr (offiziell, үгээр) → ___', a: [[off(h, m)]], e: 'Албан ёсны: цаг + Uhr + минут. 1 цаг = "ein Uhr".', wide: true };
    return { ...body, id, lesson: 'gen' };
  }
  const choices = [21 + Math.floor(Math.random() * 79), 101 + Math.floor(Math.random() * 899), 1000 + Math.floor(Math.random() * 1100)];
  const n = choices[Math.floor(Math.random() * 3)];
  const body: Num = { t: 'num', q: n + ' → үгээр бич', n, e: 'Нэгж + und + арав: 64 = vierundsechzig. 1200 = (ein)tausendzweihundert. Бүгд нэг үг.' };
  return { ...body, id, lesson: 'gen' };
}
