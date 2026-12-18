import type { ReqKey } from '@/content/types';
import { REQ_LABEL } from '@/content/writing';
import { cap } from './text';

/** Бүлэг дуусгахад тооцогдох бичвэрийн доод урт (SQL save_writing-тэй ижил) */
export const MIN_PASS_CHARS = 100;

export type CheckResult = {
  sentences: number;
  req: { key: ReqKey; ok: boolean; label: string }[];
  traps: string[];
};

const MOVE = /\b(gefahren|gegangen|gekommen|geflogen|gelaufen|angekommen|abgefahren|umgestiegen|aufgestanden|geblieben|gereist|gewesen|passiert|zurückgekommen|losgefahren|eingestiegen|ausgestiegen|geschwommen|gewandert)\b/i;
const HAB = /\b(gegessen|getrunken|gemacht|gesehen|gelesen|geschlafen|gekauft|gespielt|gekocht|gelernt|besucht|gefeiert|aufgeräumt|eingekauft|gearbeitet|getroffen|geschrieben|gehört|telefoniert|ferngesehen|angerufen|gefrühstückt)\b/i;
const HABEN_AUX = /\b(habe|hast|hat|haben|habt)\b/i;
const SEIN_AUX = /\b(bin|bist|ist|sind|seid)\b/i;
const SUBJ = '(ich|du|er|sie|es|wir|ihr|man)';

export function splitSentences(t: string): string[] {
  return t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 3);
}

export function checkWriting(text: string, req: ReqKey[]): CheckResult {
  const s = splitSentences(text);
  const has = (re: RegExp) => re.test(text);
  const R: Record<ReqKey, boolean> = {
    sent3: s.length >= 3, sent4: s.length >= 4, sent5: s.length >= 5, sent6: s.length >= 6,
    perfekt: has(/\b(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\b[^.!?]*\b(ge\w+(t|en)|\w+iert|\w+ge\w+(t|en)|besucht|bezahlt|verstanden|erzählt|vergessen|gefallen)\b/i),
    sein: s.some((x) => SEIN_AUX.test(x) && MOVE.test(x)),
    time: has(/\b(um|ab|bis|von)\s+(\d|halb|viertel|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|kurz)/i) || /\d{1,2}[:.]\d\d|\d\s*uhr/i.test(text),
    connect: has(/\b(dann|danach|zuerst|aber|denn|später|leider|besonders|deshalb|auch|und dann)\b/i),
    greet: /^\s*(liebe|lieber|hallo|hi|sehr geehrte|guten tag)/i.test(text),
    close: has(/(viele grüße|liebe grüße|herzliche grüße|mit freundlichen grüßen|bis bald|tschüss|danke!|lg\b)/i),
    trenn: has(/\b(ab|an|auf|ein|um|aus|fern|mit|zurück|vor|runter)\s*[.!?,]/i) || has(/\b(abholen|anrufen|ankommen|abfahren|einkaufen|umsteigen|aufstehen|abgeholt|angekommen|angerufen|aufgestanden)\b/i),
    warhatte: has(/\b(war|warst|waren|wart|hatte|hattest|hatten|hattet)\b/i),
    gibt: has(/\b(es gibt|gibt es)\b/i),
    dativ: has(/\b(mir|dir|ihm|uns|euch|ihnen|Ihnen|dem|einem|einer|im|am)\b/) || has(/\b(neben|vor|hinter|in|an|auf|zwischen|mit|bei|nach)\s+der\b/i),
    wo: has(/\b(neben|vor|hinter|zwischen|an|auf|unter|über|in)\s+(dem|der|einem|einer|den)\b/i) || /\b(im|am)\s+[A-ZÄÖÜ]/.test(text),
    haben: has(/\b(hat|habe|haben|hast|habt|brauche|brauchen|braucht)\b[^.!?]*\b(einen|eine|ein|keinen|keine|kein|drei|zwei|vier|fünf)\b/i),
    kein: has(/\b(kein|keine|keinen|nicht|nie)\b/i),
    modal: has(/\b(kann|kannst|können|könnt|will|willst|wollen|wollt|muss|musst|müssen|müsst|darf|darfst|dürfen|dürft|soll|sollst|sollen|sollt|möchte|möchtest|möchten)\b/i),
    imperativ: s.some((x) => /^(bitte\s+)?[A-ZÄÖÜ][a-zäöüß]+(e|t)?\b/.test(x) && /!\s*$/.test(x)) || has(/\b(gehen|nehmen|trinken|biegen|kommen|machen|bringen)\s+Sie\b/),
    denn: has(/\bdenn\b/i),
    komparativ: has(/\b\w+er\s+als\b/i) || has(/\b(besser|lieber|mehr)\b/i) || has(/\bam\s+\w+sten\b/i),
    datum: has(/\b(am|der|den)\s+(\w+ten|\w+sten|ersten|dritten|siebten|\d+\.)\s/i),
    wuerde: has(/\b(würde|würdest|würden|würdet)\b/i),
    possessiv: has(/\b(mein|meine|meinen|dein|deine|sein|seine|ihr|ihre|unser|unsere)\b/i),
    question: has(/\?/),
  };

  const T: string[] = [];
  if (/halb\s+vor/i.test(text)) T.push('"halb vor …" гэж хэлдэггүй. 9:30 = halb zehn (дараагийн цаг, vor/nach хэрэггүй).');
  const ins = text.match(/\bins\s+(Park|Zoo|Supermarkt|Garten|Tierpark|Markt|Unterricht|Bahnhof|See|Bett\w*)\b/i);
  if (ins && !/bett/i.test(ins[1])) T.push(`"ins ${ins[1]}" → der-үг тул "in den ${ins[1]}".`);
  const kn = text.match(/\bkeine\s+(Job|Termin|Park|Hund|Bruder|Kaffee|Salat|Käse|Fisch|Garten|Balkon|Zoo|Hafen|Spielplatz|Fernseher|Computer|Schrank|Tisch|Stuhl|Teppich|Sessel|Laptop|Drucker|Film)\b/);
  if (kn) T.push(`"keine ${kn[1]}" → der-үг тул Akkusativ-д "keinen ${kn[1]}".`);
  if (/\b(Engeisch|Mongoeisch|Englich|Mongolich|English)\b/.test(text)) T.push('Бичлэг: Englisch, Mongolisch (Германаар).');
  if (/\bich\s+bin\s+\d+\s+(jahre|jahren)\s*(alt)?\b/i.test(text) && /jahren/i.test(text)) T.push('"… Jahren alt" биш "… Jahre alt".');
  if (/\b(ich|du|er|wir)\s+(gefalle|gefällst)\b/i.test(text)) T.push('gefallen: таалагдаж буй юм өгүүлэгдэхүүн. "Berlin gefällt mir" (✗ Ich gefalle Berlin).');
  s.forEach((x) => {
    const short = x.length > 50 ? x.slice(0, 50) + '…' : x;
    const inv = new RegExp('^(gestern|heute|morgen|dann|danach|zuerst|leider|dort|hier|jetzt|später|abends|vielleicht|deshalb)\\s+' + SUBJ + '\\s', 'i');
    const inv2 = new RegExp('^(am|im|um)\\s+\\S+(\\s+uhr)?\\s+' + SUBJ + '\\s', 'i');
    const inv3 = new RegExp('^(letzten|letztes|letzte)\\s+\\S+\\s+' + SUBJ + '\\s', 'i');
    if (inv.test(x) || inv2.test(x) || inv3.test(x)) T.push(`Үйл үгийн байрлал: "${short}" — эхний хэсгийн дараа шууд үйл үг орно (Am Montag GEHE ich …).`);
    if (HABEN_AUX.test(x) && MOVE.test(x) && !SEIN_AUX.test(x)) T.push(`"${short}" — хөдөлгөөний үйл үг тул sein (bin/ist … gefahren).`);
    if (SEIN_AUX.test(x) && HAB.test(x) && !HABEN_AUX.test(x) && !MOVE.test(x)) T.push(`"${short}" — энэ үйл үг haben-тэй (habe … gegessen).`);
    if (/^[a-zäöü]/.test(x)) T.push(`Өгүүлбэр том үсгээр эхэлнэ: "${short}"`);
  });
  const lowerNoun = text.match(/\b(der|die|das|den|dem|ein|eine|einen|einem|kein|keine|keinen|mein|meine|meinen)\s+(stadt|park|wohnung|zimmer|küche|bahnhof|zug|reise|freund|freundin|familie|film|kino|café|see|platz|straße|bank|post|apotheke|balkon|garten|bad|wetter|sommer|winter|frühstück|hobby|hobbys|mutter|vater|bruder|schwester|arbeit|uni|schule|haus|auto|buch)\b/);
  if (lowerNoun) T.push(`Нэр үг том үсгээр: "${lowerNoun[2]}" → "${cap(lowerNoun[2])}".`);
  return {
    sentences: s.length,
    req: req.map((k) => ({ key: k, ok: R[k], label: REQ_LABEL[k] })),
    traps: Array.from(new Set(T)),
  };
}
