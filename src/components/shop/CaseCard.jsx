import React from 'react';
import { Coins, Loader2 } from 'lucide-react';
import CigarettePack from './CigarettePack';

export default function CaseCard({ pack, onOpen, loading, disabled }) {
  return (
    <div className="bg-[#1F2228] rounded-xl p-4 flex items-center gap-4">
      <CigarettePack color={pack.case_color} name={pack.name} icon={pack.icon || '🚬'} />
      <div className="flex-1 min-w-0">
        <h3 className="text-white font-semibold text-sm">{pack.name}</h3>
        {pack.description && <p className="text-white/40 text-xs mt-0.5">{pack.description}</p>}
        <p className="text-[#FF8A00] text-sm font-bold mt-2 flex items-center gap-1">
          <Coins size={12} /> {pack.price}
        </p>
      </div>
      <button
        onClick={() => onOpen(pack)}
        disabled={loading || disabled}
        className="px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-medium disabled:opacity-40 hover:bg-[#FF9D1A] transition-colors flex items-center gap-1.5 shrink-0"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : 'Öffnen'}
      </button>
    </div>
  );
}