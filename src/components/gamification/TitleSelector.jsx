import React from 'react';
import { Check } from 'lucide-react';

export default function TitleSelector({ items, selectedItemId, onSelect }) {
  if (!items || items.length === 0) {
    return <p className="text-white/40 text-sm">Noch keine Titel erworben. Besuche den Shop!</p>;
  }
  return (
    <div className="space-y-2">
      <button
        onClick={() => onSelect('')}
        className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
          !selectedItemId
            ? 'bg-[#FF8A00]/15 border border-[#FF8A00]'
            : 'bg-[#0E1013] border border-transparent hover:bg-white/5'
        }`}
      >
        <span className="text-white/60 text-sm">Kein Titel</span>
        {!selectedItemId && <Check size={16} className="text-[#FF8A00]" />}
      </button>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.shop_item_id)}
          className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
            selectedItemId === item.shop_item_id
              ? 'bg-[#FF8A00]/15 border border-[#FF8A00]'
              : 'bg-[#0E1013] border border-transparent hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            {item.shop_item_icon && <span className="text-lg">{item.shop_item_icon}</span>}
            <span className="text-white text-sm font-medium">{item.shop_item_name}</span>
          </div>
          {selectedItemId === item.shop_item_id && <Check size={16} className="text-[#FF8A00]" />}
        </button>
      ))}
    </div>
  );
}