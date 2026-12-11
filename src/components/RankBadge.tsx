import { RANKS, STARS_PER_RANK, type RankTier } from '@/lib/ranks';

const TIER: Record<RankTier, { fill: string; stroke: string; text: string }> = {
  mannschaft: { fill: '#C98B57', stroke: '#8A5A33', text: '#fff' },
  unteroffizier: { fill: '#9CA3AF', stroke: '#6B7280', text: '#fff' },
  offizier: { fill: '#F5B301', stroke: '#B98500', text: '#3A2A00' },
  stabsoffizier: { fill: '#FF6B00', stroke: '#C24F00', text: '#fff' },
  general: { fill: '#2B2118', stroke: '#000', text: '#FFD27A' },
};

/** Цолны тэмдэг: бамбай (цолны түвшингийн өнгө) + цолны дугаар + 3 од */
export function RankBadge({ rankIndex, stars, size = 56 }: { rankIndex: number; stars: number; size?: number }) {
  const r = RANKS[rankIndex];
  const c = TIER[r.tier];
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 60 69" role="img" aria-label={`${r.de}, ${stars} од`}>
      <path d="M30 2 L56 11 V33 C56 50 44 61 30 67 C16 61 4 50 4 33 V11 Z" fill={c.fill} stroke={c.stroke} strokeWidth="3" />
      {r.tier === 'mannschaft' && Array.from({ length: Math.min(3, (rankIndex % 5) + 1) }).map((_, i) => (
        <path key={i} d={`M17 ${22 + i * 7} L30 ${29 + i * 7} L43 ${22 + i * 7}`} fill="none" stroke={c.text} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {r.tier !== 'mannschaft' && (
        <text x="30" y="40" textAnchor="middle" fontSize="20" fontWeight="900" fill={c.text} fontFamily="Nunito, system-ui">{rankIndex + 1}</text>
      )}
      {Array.from({ length: STARS_PER_RANK }).map((_, i) => (
        <path key={i} transform={`translate(${16 + i * 14} 50) scale(0.42)`} d="M12 1l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 16.8 5.6 20.4l1.5-7.1L1.7 8.4l7.2-.8z"
          fill={i < stars ? '#FFD23F' : 'rgba(255,255,255,0.35)'} stroke={i < stars ? '#B98500' : 'none'} strokeWidth="1.2" />
      ))}
    </svg>
  );
}
