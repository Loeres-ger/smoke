import React, { useState } from 'react';
import { api } from '@/api/client';
import { X, Banknote, CreditCard, Camera, Loader2, Check } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function AddMachineSheet({ userLocation, onClose, onSuccess }) {
  const [paymentCash, setPaymentCash] = useState(true);
  const [paymentCard, setPaymentCard] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError(null);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleSubmit = async () => {
    if (!photo) {
      setError('Ein Foto ist zur Verifizierung erforderlich.');
      return;
    }
    if (!userLocation) {
      setError('Standort nicht verfügbar. Bitte Standortzugriff erlauben.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { file_url } = await api.integrations.Core.UploadPublicFile({ file: photo });

      const res = await api.functions.invoke('addMachineWithReward', {
        latitude: userLocation[0],
        longitude: userLocation[1],
        payment_cash: paymentCash,
        payment_card: paymentCard,
        photo_url: file_url,
      });

      if (res.data.rankUp) {
        toast({ title: '🎉 Neuer Rang erreicht!', description: res.data.newRank?.name });
      } else {
        toast({ title: 'Automat hinzugefügt!', description: `+${res.data.pointsAward} Punkte, +${res.data.coinsAward} Kippenstummel` });
      }

      onSuccess();
    } catch (err) {
      setError(err.message || 'Fehler beim Speichern.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-[1002] bg-background flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-foreground text-lg font-semibold">Automat hinzufügen</h2>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-none">
        {/* Location */}
        <div>
          <label className="text-muted-foreground text-sm mb-2 block">Standort</label>
          <div className="bg-card p-3.5 rounded-lg text-foreground/80 text-sm font-mono">
            {userLocation ? `${userLocation[0].toFixed(5)}, ${userLocation[1].toFixed(5)}` : 'Standort wird ermittelt...'}
          </div>
          <p className="text-muted-foreground/70 text-xs mt-1.5">Dein aktueller Standort wird verwendet.</p>
        </div>

        {/* Payment methods */}
        <div>
          <label className="text-muted-foreground text-sm mb-2 block">Zahlungsarten</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPaymentCash(!paymentCash)}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg flex-1 transition-colors ${
                paymentCash ? 'bg-primary/15 text-primary border border-primary' : 'bg-card text-muted-foreground/70 border border-transparent'
              }`}
            >
              <Banknote size={18} /> Bar
            </button>
            <button
              type="button"
              onClick={() => setPaymentCard(!paymentCard)}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg flex-1 transition-colors ${
                paymentCard ? 'bg-primary/15 text-primary border border-primary' : 'bg-card text-muted-foreground/70 border border-transparent'
              }`}
            >
              <CreditCard size={18} /> Karte
            </button>
          </div>
        </div>

        {/* Photo upload */}
        <div>
          <label className="text-muted-foreground text-sm mb-2 block">Foto zur Verifizierung <span className="text-primary">*</span></label>
          {photoPreview ? (
            <div className="relative">
              <img src={photoPreview} alt="Vorschau" className="w-full h-48 object-cover rounded-lg" />
              <button
                onClick={removePhoto}
                className="absolute top-2 right-2 bg-black/70 text-foreground w-11 h-11 rounded-full hover:bg-black/90 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="block w-full h-48 bg-card rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-secondary transition-colors border border-dashed border-border">
              <Camera size={32} className="text-muted-foreground/70 mb-2" />
              <span className="text-muted-foreground text-sm">Foto des Automaten aufnehmen</span>
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          )}
          <p className="text-muted-foreground/70 text-xs mt-1.5">Pflichtfeld – beweist, dass hier ein Automat steht.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm select-text">{error}</div>
        )}
      </div>

      <div className="px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)_+_1rem)] border-t border-border">
        <button
          onClick={handleSubmit}
          disabled={submitting || !photo || !userLocation}
          className="w-full bg-primary text-primary-foreground py-3.5 rounded-full font-medium flex items-center justify-center gap-2 disabled:opacity-40 hover:bg-primary/90 transition-colors disabled:hover:bg-primary"
        >
          {submitting ? (
            <><Loader2 size={18} className="animate-spin" /> Wird gesendet...</>
          ) : (
            <><Check size={18} /> Automat eintragen</>
          )}
        </button>
      </div>
    </div>
  );
}