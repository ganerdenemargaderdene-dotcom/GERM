/** Монголын цагаар өнөөдрийн огноо YYYY-MM-DD */
export function mnToday(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}
const WD = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
export function prettyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${m}/${d} (${WD[wd]})`;
}
/** Профайлын streak одоо хүчинтэй эсэх (өчигдөр эсвэл өнөөдөр идэвхтэй байсан бол) */
export function liveStreak(streak: number, lastActive: string | null): number {
  if (!lastActive) return 0;
  const t = mnToday();
  return lastActive === t || lastActive === addDays(t, -1) ? streak : 0;
}
