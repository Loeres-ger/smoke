import React from 'react';
import { X, Navigation, AlertCircle, PackageX, Banknote, CreditCard, MapPin, Lock } from 'lucide-react';

export default function MachineDetails({ machine, isAuthed, onClose, onReport, onLoginRequired }) {
  const openRoute = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${machine.latitude},${machine.longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[1001] bg-[#1F2228] rounded-t-2xl p-5 pb-[calc(env(safe-area-inset-bottom)_+_1.5rem)] kr-slide-up">
      <div className="w-10 h-1 bg-white/15 rounded-full mx-auto mb-4" />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2">
          <MapPin size={18} className="text-[#FF8A00] mt-0.5 shrink-0" />
          <div>
            <h2 className="text-white text-lg font-semibold leading-tight">{machine.name}</h2>
            <p className="text-white/40 text-sm">Zigarettenautomat</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      {/* Status badge */}
      <div className="mb-4">
        {machine.status === 'active' && (
          <span className="inline-block px-2.5 py-1 bg-[#FF8A00]/15 text-[#FF8A00] text-xs font-medium rounded-md">Aktiv</span>
        )}
        {machine.status === 'empty' && (
          <span className="inline-block px-2.5 py-1 bg-yellow-500/15 text-yellow-400 text-xs font-medium rounded-md">Leer gemeldet</span>
        )}
        {machine.status === 'defective' && (
          <span className="inline-block px-2.5 py-1 bg-red-500/15 text-red-400 text-xs font-medium rounded-md">Defekt gemeldet</span>
        )}
      </div>

      {/* Payment methods */}
      <div className="flex gap-2 mb-5">
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${machine.payment_cash ? 'bg-white/10 text-white' : 'bg-white/5 text-white/25'}`}>
          <Banknote size={16} /> Bar
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${machine.payment_card ? 'bg-white/10 text-white' : 'bg-white/5 text-white/25'}`}>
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
        className="w-full bg-[#FF8A00] text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 mb-2 hover:bg-[#FF9D1A] transition-colors"
      >
        <Navigation size={18} /> Route öffnen
      </button>

      {/* Report buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => (isAuthed ? onReport(machine, 'empty') : onLoginRequired())}
          className={`flex-1 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors ${
            isAuthed ? 'bg-white/5 text-white/70 hover:bg-white/10' : 'bg-white/5 text-white/30'
          }`}
        >
          {isAuthed ? <PackageX size={16} /> : <Lock size={14} />} Leer
        </button>
        <button
          onClick={() => (isAuthed ? onReport(machine, 'defective') : onLoginRequired())}
          className={`flex-1 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors ${
            isAuthed ? 'bg-white/5 text-white/70 hover:bg-white/10' : 'bg-white/5 text-white/30'
          }`}
        >
          {isAuthed ? <AlertCircle size={16} /> : <Lock size={14} />} Defekt
        </button>
      </div>
      {!isAuthed && (
        <p className="text-white/30 text-xs text-center mt-2.5">
          <button onClick={onLoginRequired} className="text-[#FF8A00] hover:underline">Anmelden zum Melden</button>
        </p>
      )}
    </div>
  );
}