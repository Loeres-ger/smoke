import React, { useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { formatOdds, rarityTier } from '@/lib/rarity';
import { packImages, PACK_GLOW } from './packs';
import StubIcon from './StubIcon';

export default function CaseCard({ pack, titles, ownedCounts, onOpen, loading, disabled }) {
  const [showOdds, setShowOdds] = useState(false);
  const { closed } = packImages(pack.case_color);
  const collected = titles.filter((t) => ownedCounts.get(t.id)).length;
  const sorted = [...titles].sort((a, b) => (a.rarity || 1) - (b.rarity || 1));

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-4 p-4">
        <div className="group relative h-36 w-28 shrink-0">
          <div className="absolute inset-3 rounded-full blur-2xl transition-opacity group-hover:opacity-100 opacity-70"
            style={{ background: PACK_GLOW[pack.case_color] || PACK_GLOW.blue }} />
          <img src={closed} alt={pack.name} draggable={false}
            className="relative h-full w-full object-contain drop-shadow-xl transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-3deg]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-tight text-foreground">{pack.name}</h3>
          {pack.description && <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{pack.description}</p>}
          <p className="mt-2 text-xs text-muted-foreground">
            {collected} / {titles.length} Titel gesammelt
          </p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(collected / Math.max(1, titles.length)) * 100}%` }} />
          </div>
          <button
            onClick={() => onOpen(pack)}
            disabled={loading || disabled}
            className="mt-3 flex h-10 items-center gap-2 rounded-full bg-primary pl-4 pr-3 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-transform active:scale-95 disabled:opacity-40"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Öffnen'}
            <span className="flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-xs">
              {pack.price} <StubIcon className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

      <button
        onClick={() => setShowOdds((v) => !v)}
        className="flex w-full items-center justify-between border-t border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:bg-muted/50"
      >
        Inhalt & Chancen
        <ChevronDown size={16} className={`transition-transform ${showOdds ? 'rotate-180' : ''}`} />
      </button>
      {showOdds && (
        <ul className="divide-y divide-border border-t border-border">
          {sorted.map((t) => {
            const tier = rarityTier(t.rarity);
            const owned = ownedCounts.get(t.id) || 0;
            return (
              <li key={t.id} className="flex items-center gap-3 px-4 py-2">
                <span className="w-6 text-center text-lg">{owned ? t.icon : '❔'}</span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${owned ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                    {owned ? t.name : '???'}
                  </p>
                  <p className="text-[11px] font-semibold" style={{ color: tier.color }}>{tier.label}</p>
                </div>
                {owned > 1 && <span className="text-[11px] text-muted-foreground">×{owned}</span>}
                <span className="font-mono text-xs text-muted-foreground">{formatOdds(t)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
