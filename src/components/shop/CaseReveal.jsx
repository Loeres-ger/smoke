import React from 'react';
import { Sparkles } from 'lucide-react';

export default function CaseReveal({ result, onClose }) {
  if (!result) return null;

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1F2228] rounded-2xl p-8 max-w-sm w-full text-center kr-slide-up">
        <Sparkles size={28} className="text-[#FF8A00] mx-auto mb-3" />
        <p className="text-white/50 text-sm mb-5">Sammlerstück erhalten!</p>
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-[#0E1013] flex items-center justify-center text-4xl">
            {result.item?.icon || '🎖️'}
          </div>
        </div>
        <h3 className="text-white text-lg font-bold">{result.item?.name}</h3>
        <p className="text-[#FF8A00] text-xs font-semibold mt-1">
          Seltenheit: 1 aus {result.item?.rarity || 1}
        </p>
        <button
          onClick={onClose}
          className="w-full mt-6 bg-[#FF8A00] text-white py-3 rounded-lg font-medium hover:bg-[#FF9D1A] transition-colors"
        >
          Weiter
        </button>
      </div>
    </div>
  );
}