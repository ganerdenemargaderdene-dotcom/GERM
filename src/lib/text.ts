export const norm = (s: string) =>
  String(s).toLowerCase().replace(/ß/g, 'ss').replace(/[.,!?;:„“"()]/g, ' ').replace(/\s+/g, ' ').trim();
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export function speak(text: string) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text.replace(/___/g, '…'));
    u.lang = 'de-DE';
    u.rate = 0.92;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* дуу тоглуулах боломжгүй төхөөрөмж */
  }
}
