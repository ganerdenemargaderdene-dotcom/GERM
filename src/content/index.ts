import { L01, L02, L03, L04, L05, L06, L07, L08 } from './a11_part1';
import { L09, L10, L11, L12, L13, L14, L15, T01 } from './a_legacy';
import { L16, L17, L18, L19, L20, L21, L22, L23, L24 } from './a12_part2';
import type { Item, Lesson } from './types';

/** Сургалтын замын дараалал. T01 нь L08-ийн дараах давтлагын бүлэг. */
export const LESSONS: Lesson[] = [L01, L02, L03, L04, L05, L06, L07, L08, T01, L09, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19, L20, L21, L22, L23, L24];

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const ALL_ITEMS: Item[] = LESSONS.flatMap((l) => l.items);
export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));

export const MODULES: { book: 'A1.1' | 'A1.2'; module: number; title: string }[] = [
  { book: 'A1.1', module: 1, title: 'Модуль 1 · Танилцах' },
  { book: 'A1.1', module: 2, title: 'Модуль 2 · Эд зүйл, оффис' },
  { book: 'A1.1', module: 3, title: 'Модуль 3 · Чөлөөт цаг, хоол' },
  { book: 'A1.1', module: 4, title: 'Модуль 4 · Аялал, өнгөрсөн цаг' },
  { book: 'A1.2', module: 5, title: 'Модуль 5 · Хот, орон байр' },
  { book: 'A1.2', module: 6, title: 'Модуль 6 · Төлөвлөгөө, эрүүл мэнд' },
  { book: 'A1.2', module: 7, title: 'Модуль 7 · Гэр, хүмүүс, дүрэм' },
  { book: 'A1.2', module: 8, title: 'Модуль 8 · Хувцас, цаг агаар, баяр' },
];

export function lessonLabel(l: Lesson): string {
  return l.num === 0 ? 'Давтлага' : 'L' + l.num;
}
