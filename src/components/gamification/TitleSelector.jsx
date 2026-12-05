import React from 'react';
import { Check } from 'lucide-react';

// Titles can be owned more than once; the selector shows each title once.
export default function TitleSelector({ items, selectedItemId, onSelect }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Titel. Im Kiosk warten 50 Stück darauf, gezogen zu werden.</p>;
  }

  const titles = [];
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item.shop_item_id)) seen.get(item.shop_item_id).count += 1;
    else {
      const entry = { ...item, count: 1 };
      seen.set(item.shop_item_id, entry);
      titles.push(entry);
    }
  }

  const option = (key, selected, onClick, content) => (
    <button
      key={key}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition-colors ${
        selected ? 'border-primary bg-primary/10' : 'border-border bg-background hover:bg-muted/60'
      }`}
    >
      {content}
      {selected && <Check size={16} className="shrink-0 text-primary" />}
    </button>
  );

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {option('none', !selectedItemId, () => onSelect(''), <span className="text-sm text-muted-foreground">Kein Titel</span>)}
      {titles.map((t) => option(t.shop_item_id, selectedItemId === t.shop_item_id, () => onSelect(t.shop_item_id), (
        <span className="flex min-w-0 items-center gap-2">
          {t.shop_item_icon && <span className="text-lg">{t.shop_item_icon}</span>}
          <span className="truncate text-sm font-medium text-foreground">{t.shop_item_name}</span>
          {t.count > 1 && <span className="shrink-0 text-xs text-muted-foreground">×{t.count}</span>}
        </span>
      )))}
    </div>
  );
}
