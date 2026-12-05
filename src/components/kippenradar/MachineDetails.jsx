import React from 'react';
import { X, Navigation, AlertCircle, PackageX, Banknote, CreditCard, MapPin, Lock } from 'lucide-react';

export default function MachineDetails({ machine, isAuthed, onClose, onReport, onLoginRequired }) {
  const openRoute = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${machine.latitude},${machine.longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-[1001] mx-auto max-w-lg rounded-t-3xl border border-b-0 border-border bg-card p-5 pb-[calc(env(safe-area-inset-bottom)_+_1.5rem)] shadow-2xl kr-slide-up">
      <div className="w-10 h-1 bg-muted rounded-full mx-auto mb-4" />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2">
          <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
          <div>
            <h2 className="text-foreground text-lg font-semibold leading-tight">{machine.name}</h2>
            <p className="text-muted-foreground text-sm">Zigarettenautomat</p>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      {/* Status badge */}
      <div className="mb-4">
        {machine.status === 'active' && (
          <span className="inline-block px-2.5 py-1 bg-primary/15 text-primary text-xs font-medium rounded-md">Aktiv</span>
        )}
        {machine.status === 'empty' && (
          <span className="inline-block px-2.5 py-1 bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 text-xs font-medium rounded-md">Leer gemeldet</span>
        )}
        {machine.status === 'defective' && (
          <span className="inline-block px-2.5 py-1 bg-red-500/15 text-red-600 dark:text-red-400 text-xs font-medium rounded-md">Defekt gemeldet</span>
        )}
      </div>

      {/* Payment methods */}
      <div className="flex gap-2 mb-5">
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${machine.payment_cash ? 'bg-muted text-foreground' : 'bg-muted/60 text-muted-foreground/70'}`}>
          <Banknote size={16} /> Bar
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${machine.payment_card ? 'bg-muted text-foreground' : 'bg-muted/60 text-muted-foreground/70'}`}>
          <CreditCard size={16} /> Karte
        </div>
      </div>

      {/* Verification photo */}
      {machine.photo_url && (
        <img src={machine.photo_url} alt="Automat" className="w-full h-36 object-cover rounded-lg mb-5" />
      )}

      {/* Navigate button */}
      <button
        onClick={openRoute}
        className="w-full bg-primary text-primary-foreground py-3 rounded-full font-medium flex items-center justify-center gap-2 mb-2 hover:bg-primary/90 transition-colors"
      >
        <Navigation size={18} /> Route öffnen
      </button>

      {/* Report buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => (isAuthed ? onReport(machine, 'empty') : onLoginRequired())}
          className={`flex-1 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors ${
            isAuthed ? 'bg-muted/60 text-foreground/70 hover:bg-muted' : 'bg-muted/60 text-muted-foreground/70'
          }`}
        >
          {isAuthed ? <PackageX size={16} /> : <Lock size={14} />} Leer
        </button>
        <button
          onClick={() => (isAuthed ? onReport(machine, 'defective') : onLoginRequired())}
          className={`flex-1 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors ${
            isAuthed ? 'bg-muted/60 text-foreground/70 hover:bg-muted' : 'bg-muted/60 text-muted-foreground/70'
          }`}
        >
          {isAuthed ? <AlertCircle size={16} /> : <Lock size={14} />} Defekt
        </button>
      </div>
      {!isAuthed && (
        <p className="text-muted-foreground/70 text-xs text-center mt-2.5">
          <button onClick={onLoginRequired} className="text-primary hover:underline">Anmelden zum Melden</button>
        </p>
      )}
    </div>
  );
}