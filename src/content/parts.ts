// Бүлэг бүрийг жижиг хэсгүүдэд хуваана: Үгс → Дүрэм → Өгүүлбэр → Бүлгийн шалгалт → Бичих.
// Хэсгийн id: "L09.1", "L09.2" … ; шалгалт: "L09.T". lesson_progress-д эдгээр id-гаар хадгалагдана.
import { LESSONS } from './index';
import { WRITING } from './writing';
import type { Item, Lesson, WritingTask } from './types';

export const PASS_PCT = 85; // хэсгийг давахад шаардах эхний оролдлогын хувь
export const OLD_PASS_PCT = 80; // хуучин (бүлгийг бүхлээр нь) давсан босго
export const MAX_PART = 14; // нэг хэсэгт хамгийн ихдээ хэдэн асуулт
export const TEST_SIZE = 15;
export const TEST_SECONDS_PER_ITEM = 40;

export type PartKind = 'words' | 'grammar' | 'build' | 'test' | 'write';
export type Part = {
  id: string; // L09.1 / L09.T / W09
  lesson: string;
  kind: PartKind;
  title: string;
  items: Item[]; // test, write-д хоосон (тест өөрөө санамсаргүй сонгоно)
  task?: WritingTask;
};

const KIND_TITLE: Record<'words' | 'grammar' | 'build', string> = { words: 'Үгс', grammar: 'Дүрэм', build: 'Өгүүлбэр бүтээх' };

function chunk(items: Item[]): Item[][] {
  if (items.length <= MAX_PART) return [items];
  const n = Math.ceil(items.length / MAX_PART);
  const size = Math.ceil(items.length / n);
  return Array.from({ length: n }, (_, k) => items.slice(k * size, (k + 1) * size)).filter((c) => c.length);
}

function buildParts(l: Lesson): Part[] {
  let words: Item[] = l.items.filter((i) => i.t === 'art' || i.t === 'match');
  let grammar: Item[] = l.items.filter((i) => i.t === 'mc');
  const build = l.items.filter((i) => i.t === 'fill' || i.t === 'order' || i.t === 'num');
  // Хэт цөөн үгтэй бүлэгт үгсийг дүрмийн хэсэгт нийлүүлнэ
  if (words.length < 5) { grammar = [...words, ...grammar]; words = []; }
  const groups: ['words' | 'grammar' | 'build', Item[]][] = [['words', words], ['grammar', grammar], ['build', build]];
  const parts: Part[] = [];
  for (const [kind, its] of groups) {
    if (!its.length) continue;
    const cs = chunk(its);
    cs.forEach((c, k) => parts.push({
      id: `${l.id}.${parts.length + 1}`, lesson: l.id, kind,
      title: KIND_TITLE[kind] + (cs.length > 1 ? ` ${k + 1}` : ''), items: c,
    }));
  }
  parts.push({ id: `${l.id}.T`, lesson: l.id, kind: 'test', title: 'Бүлгийн шалгалт', items: [] });
  const task = WRITING.find((w) => w.lesson === l.id);
  if (task) parts.push({ id: task.id, lesson: l.id, kind: 'write', title: 'Бичих', items: [], task });
  return parts;
}

export const PARTS_BY_LESSON: Record<string, Part[]> = Object.fromEntries(LESSONS.map((l) => [l.id, buildParts(l)]));
export const PART_BY_ID: Record<string, Part> = Object.fromEntries(Object.values(PARTS_BY_LESSON).flat().map((p) => [p.id, p]));

/** Хэсэг давсан эсэх. Хуучин хэрэглэгчийн давсан бүлгийн (L09 ≥ 80%) дасгалын хэсгүүд давсанд тооцогдоно,
 *  харин шалгалт ба бичих хэсгийг шинээр хийх ёстой. */
export function partPassed(p: Part, best: Record<string, number>, written: Set<string>): boolean {
  if (p.kind === 'write') return written.has(p.id);
  if ((best[p.id] ?? 0) >= PASS_PCT) return true;
  return p.kind !== 'test' && (best[p.lesson] ?? 0) >= OLD_PASS_PCT;
}

export type LessonState = { parts: Part[]; passed: boolean[]; done: number; total: number; complete: boolean; next: Part | null };

export function lessonState(lessonId: string, best: Record<string, number>, written: Set<string>): LessonState {
  const parts = PARTS_BY_LESSON[lessonId] ?? [];
  const passed = parts.map((p) => partPassed(p, best, written));
  const done = passed.filter(Boolean).length;
  const idx = passed.findIndex((x) => !x);
  return { parts, passed, done, total: parts.length, complete: idx === -1, next: idx === -1 ? null : parts[idx] };
}

/** Хэсэг нээлттэй эсэх: өмнөх бүх хэсэг давсан байх ёстой */
export function partUnlocked(st: LessonState, i: number): boolean {
  return st.passed.slice(0, i).every(Boolean);
}

// ------------------------------------------------------------------ Бүлгийн шалгалтын хэцүү хувилбар
// Сонголттой асуултыг бичих асуулт болгоно, нэр үгийн олон тоог бичүүлнэ. Асуултын id ижил үлдэнэ
// (явц нэг асуултад хадгалагдана).
function hardVariant(it: Item): Item {
  if (it.t === 'mc') {
    const ans = it.o[it.a];
    const blanks = (it.q.match(/___/g) ?? []).length;
    if (blanks === 1 && ans.length <= 24 && !/[…/]/.test(ans) && !/\s—\s/.test(it.q)) {
      // Урт үгэнд (олон зөв хариулт гарч болзошгүй) эхний үсгийг сануулна
      const hint = ans.length > 4 && !/\(/.test(it.q) ? `  (${ans[0]}…)` : '';
      return { t: 'fill', q: it.q + hint, a: [[ans]], e: it.e, id: it.id, lesson: it.lesson };
    }
    return it;
  }
  if (it.t === 'art') {
    const m = /^(der|das|die)\s+(.+)$/.exec(it.pl);
    if (m && m[2] !== it.w) {
      return { t: 'fill', q: `${it.art} ${it.w} (${it.mn}) → олон тоо: die ___`, a: [[m[2]]], e: `${it.art} ${it.w} → ${it.pl}`, id: it.id, lesson: it.lesson };
    }
    return { t: 'fill', q: `___ ${it.w} (${it.mn})`, a: [[it.art]], e: `${it.art} ${it.w}`, id: it.id, lesson: it.lesson };
  }
  return it;
}

export function testItems(lessonId: string, shuffle: <T>(a: T[]) => T[]): Item[] {
  const l = LESSONS.find((x) => x.id === lessonId);
  if (!l) return [];
  const pool = shuffle(l.items.filter((i) => i.t !== 'match'));
  // Төрлүүдийг тэнцвэртэй авна: бичих төрлийг түрүүлж
  const typed = pool.filter((i) => i.t !== 'art' && i.t !== 'mc');
  const rest = pool.filter((i) => i.t === 'art' || i.t === 'mc');
  const pick = [...typed.slice(0, Math.ceil(TEST_SIZE / 2)), ...rest].slice(0, TEST_SIZE);
  return shuffle(pick).map(hardVariant);
}

export function partHref(p: Part): string {
  if (p.kind === 'write') return `/write/${p.id}`;
  if (p.kind === 'test') return `/play?test=${p.lesson}`;
  return `/play?part=${p.id}`;
}
