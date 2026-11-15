export function rarityTier(rarity) {
  const x = rarity || 1;
  if (x >= 50) {
    return { label: 'Legendär', className: 'text-amber-300 bg-amber-400/10 border-amber-400/30' };
  }
  if (x >= 20) {
    return { label: 'Episch', className: 'text-purple-300 bg-purple-400/10 border-purple-400/30' };
  }
  if (x >= 8) {
    return { label: 'Selten', className: 'text-sky-300 bg-sky-400/10 border-sky-400/30' };
  }
  return { label: 'Häufig', className: 'text-white/50 bg-white/5 border-white/10' };
}