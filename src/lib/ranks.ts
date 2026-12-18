/**
 * Германы армийн (Bundeswehr) цолнуудаас сэдэвлэсэн цол. Цол бүр 3 одтой.
 * XP-ийн босго нь шат ахих тусам өсдөг.
 * 2026-12 шинэчлэлт: босгыг өндөрсгөсөн (30·n^1.55 → 50·n^1.8). Өмнө авсан цол буурахгүй (profiles.rank_floor).
 */
export type RankTier = 'mannschaft' | 'unteroffizier' | 'offizier' | 'stabsoffizier' | 'general';

export const RANKS: { de: string; mn: string; tier: RankTier }[] = [
  { de: 'Rekrut', mn: 'Шинэ цэрэг', tier: 'mannschaft' },
  { de: 'Gefreiter', mn: 'Ахлах цэрэг', tier: 'mannschaft' },
  { de: 'Obergefreiter', mn: 'Дээд цэрэг', tier: 'mannschaft' },
  { de: 'Hauptgefreiter', mn: 'Тэргүүн цэрэг', tier: 'mannschaft' },
  { de: 'Stabsgefreiter', mn: 'Штабын цэрэг', tier: 'mannschaft' },
  { de: 'Unteroffizier', mn: 'Түрүүч', tier: 'unteroffizier' },
  { de: 'Feldwebel', mn: 'Ахлагч', tier: 'unteroffizier' },
  { de: 'Oberfeldwebel', mn: 'Дээд ахлагч', tier: 'unteroffizier' },
  { de: 'Hauptfeldwebel', mn: 'Тэргүүн ахлагч', tier: 'unteroffizier' },
  { de: 'Leutnant', mn: 'Дэслэгч', tier: 'offizier' },
  { de: 'Oberleutnant', mn: 'Ахлах дэслэгч', tier: 'offizier' },
  { de: 'Hauptmann', mn: 'Ахмад', tier: 'offizier' },
  { de: 'Major', mn: 'Хошууч', tier: 'stabsoffizier' },
  { de: 'Oberstleutnant', mn: 'Дэд хурандаа', tier: 'stabsoffizier' },
  { de: 'Oberst', mn: 'Хурандаа', tier: 'stabsoffizier' },
  { de: 'General', mn: 'Генерал', tier: 'general' },
];

export const STARS_PER_RANK = 3;
export const TOTAL_STEPS = RANKS.length * STARS_PER_RANK; // 48

/** step (0..47)-д хүрэх XP. step 0 = 0 XP. */
export function xpForStep(step: number): number {
  if (step <= 0) return 0;
  return Math.round(50 * Math.pow(step, 1.8));
}

export type RankInfo = {
  step: number;
  rankIndex: number;
  rank: (typeof RANKS)[number];
  stars: number; // 1..3
  xp: number;
  stepStart: number;
  nextAt: number | null;
  progress: number; // 0..1 дараагийн од хүртэл
};

/** floor = шинэчлэлтээс өмнө авсан шат (цол буурахгүй) */
export function rankFor(xp: number, floor = 0): RankInfo {
  let step = 0;
  while (step + 1 < TOTAL_STEPS && xp >= xpForStep(step + 1)) step++;
  step = Math.min(TOTAL_STEPS - 1, Math.max(step, floor || 0));
  const rankIndex = Math.floor(step / STARS_PER_RANK);
  const stars = (step % STARS_PER_RANK) + 1;
  const stepStart = xpForStep(step);
  const nextAt = step + 1 < TOTAL_STEPS ? xpForStep(step + 1) : null;
  const progress = nextAt === null ? 1 : (xp - stepStart) / (nextAt - stepStart);
  return { step, rankIndex, rank: RANKS[rankIndex], stars, xp, stepStart, nextAt, progress: Math.max(0, Math.min(1, progress)) };
}
