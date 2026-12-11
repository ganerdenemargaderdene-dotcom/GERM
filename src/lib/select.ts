import type { Item } from '@/content/types';
import type { ItemProgress } from './types';
import { shuffle } from './text';

/** Давтах систем: шинэ болон сул асуултыг түрүүлж сонгоно, төрлийг холино */
export function pickItems(items: Item[], prog: Record<string, ItemProgress>, n: number): Item[] {
  const now = Date.now();
  const scored = items.map((i) => {
    const r = prog[i.id];
    const box = r ? r.box : -0.6;
    const ageH = r ? (now - new Date(r.updated_at).getTime()) / 36e5 : 99;
    return { i, k: box + Math.random() * 1.4 - Math.min(ageH, 72) * 0.01 - (r && r.wrong > 0 && r.box < 3 ? 0.8 : 0) };
  }).sort((a, b) => a.k - b.k);
  const chosen = scored.slice(0, n).map((x) => x.i);
  // Нэг төрлийн асуулт дараалан 3-аас олон гарахгүй
  const out = shuffle(chosen);
  for (let k = 2; k < out.length; k++) {
    if (out[k].t === out[k - 1].t && out[k].t === out[k - 2].t) {
      const j = out.findIndex((x, idx) => idx > k && x.t !== out[k].t);
      if (j > 0) [out[k], out[j]] = [out[j], out[k]];
    }
  }
  return out;
}
