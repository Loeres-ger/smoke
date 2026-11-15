import React from 'react';
import { Check, X, Undo2, Loader2 } from 'lucide-react';

function ItemChip({ label, icon, name }) {
  return (
    <div className="bg-[#0E1013] rounded-lg p-2 min-w-0">
      <p className="text-white/30 text-[10px] mb-1">{label}</p>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xl shrink-0">{icon || '🚬'}</span>
        <span className="text-white text-xs truncate">{name}</span>
      </div>
    </div>
  );
}

export default function TradeOfferCard({ offer, outgoing, busy, onRespond }) {
  const giveName = outgoing ? offer.offered_item_name : offer.requested_item_name;
  const giveIcon = outgoing ? offer.offered_item_icon : offer.requested_item_icon;
  const getName = outgoing ? offer.requested_item_name : offer.offered_item_name;
  const getIcon = outgoing ? offer.requested_item_icon : offer.offered_item_icon;

  return (
    <div className="bg-[#1F2228] rounded-xl p-3 space-y-3">
      <p className="text-white/40 text-xs">
        {outgoing ? `An ${offer.to_username}` : `Von ${offer.from_username}`}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <ItemChip label="Du gibst" icon={giveIcon} name={giveName} />
        <ItemChip label="Du bekommst" icon={getIcon} name={getName} />
      </div>

      {outgoing ? (
        <button
          onClick={() => onRespond(offer, 'cancel')}
          disabled={busy}
          className="w-full py-2.5 rounded-lg bg-white/5 text-white/70 text-sm font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-40 min-h-[44px]"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Undo2 size={14} />} Zurückziehen
        </button>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => onRespond(offer, 'accept')}
            disabled={busy}
            className="flex-1 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-medium hover:bg-[#FF9D1A] transition-colors flex items-center justify-center gap-2 disabled:opacity-40 min-h-[44px]"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Annehmen
          </button>
          <button
            onClick={() => onRespond(offer, 'decline')}
            disabled={busy}
            className="py-2.5 px-4 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-40 min-h-[44px]"
          >
            <X size={14} /> Ablehnen
          </button>
        </div>
      )}
    </div>
  );
}