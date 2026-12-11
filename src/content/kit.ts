import type { Art, Fill, Item, ItemBody, Match, MC, Order } from './types';

/** Энгийн тогтвортой hash — асуултын id нь текстээс хамаардаг тул шинэ асуулт нэмэхэд хуучин явц хадгалагдана */
export function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function keyOf(b: ItemBody): string {
  switch (b.t) {
    case 'mc': return 'mc|' + b.q + '|' + b.o.join('/');
    case 'fill': return 'fill|' + b.q;
    case 'order': return 'order|' + b.w.join('|');
    case 'art': return 'art|' + b.w;
    case 'match': return 'match|' + b.pairs.map((p) => p.join('=')).join('|');
    case 'num': return 'num|' + b.n;
  }
}

export function build(lesson: string, bodies: ItemBody[]): Item[] {
  return bodies.map((b) => ({ ...b, id: lesson + '-' + hash(keyOf(b)), lesson }) as Item);
}

export const M = (q: string, o: string[], a: number, e?: string): MC => ({ t: 'mc', q, o, a, e });
export const F = (q: string, a: (string | string[])[], e?: string): Fill => ({ t: 'fill', q, a: a.map((x) => (Array.isArray(x) ? x : [x])), e });
export const O = (w: string, a: string[], end = '.', e?: string): Order => ({ t: 'order', w: w.split('|'), a, end, e });
export const A = (w: string, art: 'der' | 'das' | 'die', pl: string, mn: string): Art => ({ t: 'art', w, art, pl, mn });
export const P = (pairs: [string, string][], q?: string): Match => ({ t: 'match', pairs, q });
/** haben эсвэл sein? */
export const HS = (p: string, aux: 'h' | 's'): MC =>
  M('___ ' + p + ' — haben эсвэл sein?', ['haben', 'sein'], aux === 'h' ? 0 : 1,
    aux === 'h' ? 'Хөдөлгөөн / төлөв өөрчлөлт биш → haben.' : 'A→B хөдөлгөөн эсвэл төлөв өөрчлөлт (bleiben, passieren ч мөн) → sein.');
