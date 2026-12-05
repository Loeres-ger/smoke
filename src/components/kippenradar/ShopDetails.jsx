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
    open: { text: 'Geöffnet', cls: 'bg-blue-500/15 text-blue-400' },
    closing_soon: { text: 'Schließt bald', cls: 'bg-yellow-500/15 text-yellow-400' },
    closed: { text: 'Geschlossen', cls: 'bg-red-500/15 text-red-400' },
    unknown: { text: 'Öffnungszeiten unbekannt', cls: 'bg-white/10 text-white/50' },
  };
  const status = statusInfo[shop.status] || statusInfo.unknown;
  const statusText = !shop.next_change ? status.text
    : shop.status === 'closed' ? `${status.text} · öffnet ${shop.next_change}`
    : shop.status === 'unknown' ? status.text
    : `${status.text} · bis ${shop.next_change}`;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[1001] bg-[#1F2228] rounded-t-2xl p-5 pb-[calc(env(safe-area-inset-bottom)_+_1.5rem)] kr-slide-up">
      <div className="w-10 h-1 bg-white/15 rounded-full mx-auto mb-4" />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2">
          <Store size={18} className="text-blue-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-white text-lg font-semibold leading-tight">{shop.name}</h2>
            <p className="text-white/40 text-sm">{shop.type_label}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      <div className="mb-4">
        <span className={`inline-block px-2.5 py-1 text-xs font-medium rounded-md ${status.cls}`}>
          {statusText}
        </span>
      </div>

      {shop.opening_hours && (
        <div className="flex items-start gap-2 mb-5 bg-white/5 rounded-lg p-3">
          <Clock size={16} className="text-white/40 mt-0.5 shrink-0" />
          <p className="text-white/60 text-sm whitespace-pre-line">
            {shop.opening_hours.split(';').map(r => r.trim()).join('\n')}
          </p>
        </div>
      )}

      <button
        onClick={openRoute}
        className="w-full bg-[#FF8A00] text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 mb-3 hover:bg-[#FF9D1A] transition-colors"
      >
        <Navigation size={18} /> Route öffnen
      </button>

      <p className="text-white/40 text-xs mb-2">Problem melden:</p>
      <div className="flex gap-2">
        {reportTypes.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => (isAuthed ? onReport(shop, type) : onLoginRequired())}
            className={`flex-1 py-2.5 rounded-lg text-xs flex flex-col items-center gap-1 transition-colors ${
              isAuthed ? 'bg-white/5 text-white/70 hover:bg-white/10' : 'bg-white/5 text-white/30'
            }`}
          >
            {isAuthed ? <Icon size={16} /> : <Lock size={14} />}
            {label}
          </button>
        ))}
      </div>
      {!isAuthed && (
        <p className="text-white/30 text-xs text-center mt-2.5">
          <button onClick={onLoginRequired} className="text-[#FF8A00] hover:underline">
            Anmelden zum Melden
          </button>
        </p>
      )}
    </div>
  );
}