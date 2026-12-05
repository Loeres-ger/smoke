import React, { useState } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { Cigarette, Store, ShoppingBag } from 'lucide-react';

const toggles = [
  { key: 'show_machines', label: 'Zigarettenautomaten', icon: Cigarette },
  { key: 'show_tobacco_shops', label: 'Tabakgeschäfte', icon: Store },
  { key: 'show_other_shops', label: 'Sonstige Verkaufsstellen', icon: ShoppingBag },
];

export default function MapSection({ user }) {
  const { refreshUser } = useAuth();
  const [prefs, setPrefs] = useState({
    show_machines: user?.show_machines !== false,
    show_tobacco_shops: user?.show_tobacco_shops !== false,
    show_other_shops: user?.show_other_shops !== false,
  });

  const toggle = async (key) => {
    const newValue = !prefs[key];
    setPrefs((prev) => ({ ...prev, [key]: newValue }));
    try {
      await api.auth.updateMe({ [key]: newValue });
      refreshUser?.();
    } catch (e) {
      setPrefs((prev) => ({ ...prev, [key]: !newValue })); // Rollback
    }
  };

  return (
    <div>
      <h2 className="text-foreground text-lg font-semibold mb-4">Karte</h2>
      <p className="text-muted-foreground text-sm mb-4">Wähle, welche Pins auf der Karte angezeigt werden.</p>
      <div className="bg-card rounded-2xl border border-border overflow-hidden border border-border">
        {toggles.map((t, i) => {
          const Icon = t.icon;
          const enabled = prefs[t.key];
          return (
            <div
              key={t.key}
              className={`px-4 py-3 flex items-center gap-3 ${i > 0 ? 'border-t border-border' : ''}`}
            >
              <Icon size={18} className="text-muted-foreground shrink-0" />
              <span className="flex-1 text-foreground text-sm">{t.label}</span>
              <button
                onClick={() => toggle(t.key)}
                className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}