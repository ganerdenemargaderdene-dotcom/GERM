/* Агуулгын алдааг шалгана: npm run check:content */
import { LESSONS, ALL_ITEMS, LESSON_BY_ID } from '../src/content/index';
import { WRITING } from '../src/content/writing';
import { norm } from '../src/lib/text';

const errs: string[] = [];
const seen = new Map<string, string>();
for (const it of ALL_ITEMS) {
  if (seen.has(it.id)) errs.push(`Давхардсан id ${it.id}`);
  seen.set(it.id, it.lesson);
  switch (it.t) {
    case 'mc':
      if (!(it.a >= 0 && it.a < it.o.length)) errs.push(`${it.id} mc зөв хариултын индекс буруу: ${it.q}`);
      if (new Set(it.o).size !== it.o.length) errs.push(`${it.id} mc давхардсан сонголт: ${it.q}`);
      break;
    case 'fill': {
      const blanks = it.q.split('___').length - 1;
      if (blanks !== it.a.length) errs.push(`${it.id} fill: ${blanks} хоосон зай, ${it.a.length} хариулт: ${it.q}`);
      break;
    }
    case 'order': {
      const tw = norm(it.w.join(' ')).split(' ').sort().join('|');
      it.a.forEach((a) => { if (norm(a).split(' ').sort().join('|') !== tw) errs.push(`${it.id} order хариулт үгтэйгээ таарахгүй: ${a}`); });
      break;
    }
    case 'match':
      if (it.pairs.length < 2 || it.pairs.length > 6) errs.push(`${it.id} match хосын тоо`);
      if (new Set(it.pairs.map((p) => p[0])).size !== it.pairs.length || new Set(it.pairs.map((p) => p[1])).size !== it.pairs.length) errs.push(`${it.id} match давхардсан хос`);
      break;
    case 'art':
      if (!['der', 'das', 'die'].includes(it.art)) errs.push(`${it.id} art`);
      break;
  }
}
for (const l of LESSONS) if (l.items.length < 12) errs.push(`${l.id} хэт цөөн асуулттай (${l.items.length})`);
for (const w of WRITING) if (!LESSON_BY_ID[w.lesson]) errs.push(`${w.id} бүлэг олдсонгүй ${w.lesson}`);
console.log(`Бүлэг: ${LESSONS.length}, асуулт: ${ALL_ITEMS.length}, бичих даалгавар: ${WRITING.length}`);
LESSONS.forEach((l) => console.log(`  ${l.id} ${String(l.items.length).padStart(3)}  ${l.title}`));
if (errs.length) { console.error('АЛДАА:\n' + errs.join('\n')); process.exit(1); }
console.log('OK — агуулгад алдаа алга.');
