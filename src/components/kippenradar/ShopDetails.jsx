import React from 'react';
import { X, Navigation, Clock, Ban, AlertCircle, Store, Lock } from 'lucide-react';

const reportTypes = [
  { type: 'no_tobacco', label: 'Kein Tabak', icon: Ban },
  { type: 'closed', label: 'Geschlossen', icon: AlertCircle },
  { type: 'wrong_hours', label: 'Falsche Zeiten', icon: Clock },
];

export default function ShopDetails({ shop, isAuthed, onClose, onReport, onLoginRequired }) {
  const openRoute = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`;
    window.open(url, '_blank');
  };

  const statusInfo = {
    open: { text: 'Geöffnet', cls: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
    closing_soon: { text: 'Schließt bald', cls: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400' },
    closed: { text: 'Geschlossen', cls: 'bg-red-500/15 text-red-600 dark:text-red-400' },
    unknown: { text: 'Öffnungszeiten unbekannt', cls: 'bg-muted text-muted-foreground' },
  };
  const status = statusInfo[shop.status] || statusInfo.unknown;
  const statusText = !shop.next_change ? status.text
    : shop.status === 'closed' ? `${status.text} · öffnet ${shop.next_change}`
    : shop.status === 'unknown' ? status.text
    : `${status.text} · bis ${shop.next_change}`;

  return (
    <div className="absolute inset-x-0 bottom-0 z-[1001] mx-auto max-w-lg rounded-t-3xl border border-b-0 border-border bg-card p-5 pb-[calc(env(safe-area-inset-bottom)_+_1.5rem)] shadow-2xl kr-slide-up">
      <div className="w-10 h-1 bg-muted rounded-full mx-auto mb-4" />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2">
          <Store size={18} className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-foreground text-lg font-semibold leading-tight">{shop.name}</h2>
            <p className="text-muted-foreground text-sm">{shop.type_label}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      <div className="mb-4">
        <span className={`inline-block px-2.5 py-1 text-xs font-medium rounded-md ${status.cls}`}>
          {statusText}
        </span>
      </div>

      {shop.opening_hours && (
        <div className="flex items-start gap-2 mb-5 bg-muted/60 rounded-lg p-3">
          <Clock size={16} className="text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-muted-foreground text-sm whitespace-pre-line">
            {shop.opening_hours.split(';').map(r => r.trim()).join('\n')}
          </p>
        </div>
      )}

      <button
        onClick={openRoute}
        className="w-full bg-primary text-primary-foreground py-3 rounded-full font-medium flex items-center justify-center gap-2 mb-3 hover:bg-primary/90 transition-colors"
      >
        <Navigation size={18} /> Route öffnen
      </button>

      <p className="text-muted-foreground text-xs mb-2">Problem melden:</p>
      <div className="flex gap-2">
        {reportTypes.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => (isAuthed ? onReport(shop, type) : onLoginRequired())}
            className={`flex-1 py-2.5 rounded-lg text-xs flex flex-col items-center gap-1 transition-colors ${
              isAuthed ? 'bg-muted/60 text-foreground/70 hover:bg-muted' : 'bg-muted/60 text-muted-foreground/70'
            }`}
          >
            {isAuthed ? <Icon size={16} /> : <Lock size={14} />}
            {label}
          </button>
        ))}
      </div>
      {!isAuthed && (
        <p className="text-muted-foreground/70 text-xs text-center mt-2.5">
          <button onClick={onLoginRequired} className="text-primary hover:underline">
            Anmelden zum Melden
          </button>
        </p>
      )}
    </div>
  );
}