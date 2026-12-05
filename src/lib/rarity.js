// Rarity tiers for collector titles. `rarity` is the "1 aus X" chance of
// drawing the title from its pack.
const TIERS = [
  { min: 5000, label: 'Mythisch', color: '#F472B6', className: 'text-pink-300 bg-pink-400/10 border-pink-400/30', confetti: ['#F472B6', '#A78BFA', '#38BDF8', '#FACC15'] },
  { min: 1000, label: 'Legendär', color: '#F59E0B', className: 'text-amber-300 bg-amber-400/10 border-amber-400/30', confetti: ['#F59E0B', '#FDE68A', '#FFFFFF'] },
  { min: 100, label: 'Episch', color: '#A855F7', className: 'text-purple-300 bg-purple-400/10 border-purple-400/30', confetti: ['#A855F7', '#E9D5FF'] },
  { min: 25, label: 'Selten', color: '#38BDF8', className: 'text-sky-300 bg-sky-400/10 border-sky-400/30', confetti: null },
  { min: 0, label: 'Häufig', color: '#9CA3AF', className: 'text-white/50 bg-white/5 border-white/10', confetti: null },
];

export function rarityTier(rarity) {
  const x = rarity || 1;
  return TIERS.find((tier) => x >= tier.min);
}

// "1 aus 10.000" for a probability (0..1) or a rarity value.
export function formatOdds({ chance, rarity }) {
  const x = chance ? 1 / chance : rarity || 1;
  return `1 aus ${Math.max(1, Math.round(x)).toLocaleString('de-DE')}`;
}
