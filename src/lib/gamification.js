// Client-side gamification utilities (for display)

export function getRankForPoints(points, ranks) {
  if (!ranks || ranks.length === 0) return { current: null, next: null };
  const sorted = [...ranks]
    .filter((r) => r.active !== false)
    .sort((a, b) => (a.min_points || 0) - (b.min_points || 0));
  let currentRank = sorted[0];
  let nextRank = null;
  for (let i = 0; i < sorted.length; i++) {
    if (points >= (sorted[i].min_points || 0)) {
      currentRank = sorted[i];
      nextRank = sorted[i + 1] || null;
    }
  }
  return { current: currentRank, next: nextRank };
}

export function getProgressPercent(points, currentRank, nextRank) {
  if (!nextRank) return 100;
  const currentMin = currentRank?.min_points || 0;
  const nextMin = nextRank.min_points || 0;
  if (nextMin <= currentMin) return 100;
  return Math.min(100, Math.round(((points - currentMin) / (nextMin - currentMin)) * 100));
}

export function formatNumber(n) {
  return new Intl.NumberFormat("de-DE").format(n || 0);
}