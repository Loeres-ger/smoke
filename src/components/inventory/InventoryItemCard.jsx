import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { formatOdds, rarityTier } from '@/lib/rarity';

export default function InventoryItemCard({ item, tradeLabel, onTrade }) {
  const tier = rarityTier(item.rarity);

  return (
    <div className="relative flex flex-col items-center gap-2 overflow-hidden rounded-2xl border border-border bg-card p-3 pt-4">
      {/* Rarity glow along the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-25"
        style={{ background: `radial-gradient(ellipse at top, ${tier.color}, transparent 70%)` }} />
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-background text-3xl shadow-sm"
        style={{ boxShadow: `0 0 0 2px ${tier.color}40` }}>
        {item.icon || '🚬'}
      </div>
      <p className="flex min-h-[2rem] items-center text-center text-xs font-semibold leading-tight text-foreground">
        {item.name}
      </p>
      {item.description && (
        <p className="line-clamp-2 text-center text-[10px] leading-snug text-muted-foreground">{item.description}</p>
      )}
      <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: tier.color }}>
        {tier.label}
      </span>
      <span className="font-mono text-[10px] text-muted-foreground">{formatOdds(item)}</span>
      {tradeLabel && (
        <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-center text-[10px] text-primary">
          <ArrowLeftRight size={10} className="shrink-0" /> {tradeLabel}
        </span>
      )}
      <button
        onClick={() => onTrade(item)}
        disabled={!!tradeLabel}
        className="mt-auto flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full bg-muted/60 py-2 text-xs font-medium text-foreground/80 transition-colors hover:bg-muted disabled:opacity-40"
      >
        <ArrowLeftRight size={12} /> Tauschen
      </button>
    </div>
  );
}
