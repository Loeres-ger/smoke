import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cookie } from 'lucide-react';

const KEY = 'kr-storage-notice';

function seen() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

// One-time hint on first visit. Smoke only stores what it needs to work, so
// this informs rather than asks for consent.
export default function StorageNotice() {
  const [visible, setVisible] = useState(() => !seen());
  const { pathname } = useLocation();
  if (!visible || pathname === '/cookies') return null;

  const dismiss = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode: show again next time */ }
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)_+_5.5rem)] z-[2400] px-3 md:bottom-4" role="region" aria-label="Hinweis zu Cookies">
      <div className="mx-auto flex max-w-md items-start gap-3 rounded-3xl border border-border bg-background/95 p-4 shadow-2xl backdrop-blur-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Cookie size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Keine Cookies, kein Tracking</p>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
            Smoke speichert nur, was zum Funktionieren nötig ist, z. B. deine Anmeldung.{' '}
            <Link to="/cookies" className="text-primary underline">Mehr erfahren</Link>
          </p>
        </div>
        <button onClick={dismiss}
          className="shrink-0 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-transform active:scale-95">
          Verstanden
        </button>
      </div>
    </div>
  );
}
