import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { rarityTier } from '@/lib/rarity';

export default function InventoryItemCard({ item, tradeLabel, onTrade }) {
  const tier = rarityTier(item.rarity);

  return (
    <div className="bg-[#1F2228] rounded-xl p-3 flex flex-col items-center gap-2">
      <div className="w-14 h-14 rounded-lg bg-[#0E1013] flex items-center justify-center text-3xl">
        {item.icon || '🚬'}
      </div>
      <p className="text-white text-xs font-medium text-center leading-tight min-h-[2rem] flex items-center">
        {item.name}
      </p>
      {item.description && (
        <p className="text-white/35 text-[10px] text-center leading-snug line-clamp-2">{item.description}</p>
      )}
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tier.className}`}>
        {tier.label} · 1 aus {item.rarity || 1}
      </span>
      {tradeLabel && (
        <span className="text-[10px] text-[#FF8A00] bg-[#FF8A00]/10 px-2 py-0.5 rounded-full flex items-center gap-1 text-center">
          <ArrowLeftRight size={10} className="shrink-0" /> {tradeLabel}
        </span>
      )}
      <button
        onClick={() => onTrade(item)}
        disabled={!!tradeLabel}
        className="w-full py-2 rounded-lg bg-white/5 text-white/70 text-xs font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-1.5 min-h-[36px] disabled:opacity-40"
      >
        <ArrowLeftRight size={12} /> Traden
      </button>
    </div>
  );
}