import React from 'react';
import { useTheme } from '@/lib/ThemeContext';
import { Sun, Moon, Monitor } from 'lucide-react';

const options = [
  { value: 'light', label: 'Hell', icon: Sun },
  { value: 'dark', label: 'Dunkel', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export default function AppearanceSection() {
  const { theme, setTheme } = useTheme();

  return (
    <div>
      <h2 className="text-foreground text-lg font-semibold mb-4">Darstellung</h2>
      <div className="grid grid-cols-3 gap-3">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = theme === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition-colors ${
                active
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-card border-border text-muted-foreground hover:bg-muted/50'
              }`}
            >
              <Icon size={22} />
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}