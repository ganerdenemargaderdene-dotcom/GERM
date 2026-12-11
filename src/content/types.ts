export type MC = { t: 'mc'; q: string; o: string[]; a: number; e?: string };
export type Fill = { t: 'fill'; q: string; a: string[][]; e?: string; wide?: boolean };
export type Order = { t: 'order'; w: string[]; a: string[]; end: string; e?: string };
export type Art = { t: 'art'; w: string; art: 'der' | 'das' | 'die'; pl: string; mn: string };
export type Match = { t: 'match'; pairs: [string, string][]; q?: string };
export type Num = { t: 'num'; q: string; n: number; e?: string };

export type ItemBody = MC | Fill | Order | Art | Match | Num;
export type Item = ItemBody & { id: string; lesson: string };

export type Lesson = {
  id: string; // L01..L24
  num: number;
  book: 'A1.1' | 'A1.2';
  module: number;
  title: string; // Германаар (номын сэдвээс)
  topic: string; // монголоор
  grammar: string[]; // богино жагсаалт
  tip: string; // HTML (зөвхөн манай агуулга, хэрэглэгчийн өгөгдөл биш)
  items: Item[];
};

export type ReqKey =
  | 'sent3' | 'sent4' | 'sent5' | 'sent6'
  | 'perfekt' | 'sein' | 'time' | 'connect' | 'greet' | 'close' | 'trenn' | 'warhatte'
  | 'gibt' | 'dativ' | 'wo' | 'haben' | 'kein' | 'modal' | 'imperativ' | 'denn' | 'komparativ'
  | 'datum' | 'wuerde' | 'possessiv' | 'question';

export type WritingTask = {
  id: string; // W01..
  lesson: string;
  title: string;
  de: string;
  mn: string;
  req: ReqKey[];
  model: string;
};
