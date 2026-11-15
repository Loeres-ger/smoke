import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Save } from 'lucide-react';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.functions.invoke('getPublicAppSettings', {});
        setSettings(res.data);
      } catch (e) {
        setSettings({ maintenance_mode: false, maintenance_message: '', registration_enabled: true });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async (updates) => {
    setSaving(true);
    try {
      await api.functions.invoke('updateAppSettings', updates);
      setSettings((prev) => ({ ...prev, ...updates }));
      toast({ title: 'Einstellungen gespeichert' });
    } catch (err) {
      toast({ title: 'Speichern fehlgeschlagen', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-10">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-foreground text-2xl font-semibold mb-6">Einstellungen</h1>

      {/* Maintenance mode */}
      <div className="bg-card rounded-xl border border-border p-5 mb-5">
        <h2 className="text-foreground text-base font-semibold mb-1">Wartungsmodus</h2>
        <p className="text-muted-foreground text-sm mb-4">Schaltet die komplette App für normale Nutzer offline. Der Admin-Bereich bleibt erreichbar.</p>

        <div className="flex items-center justify-between py-2 mb-3">
          <span className="text-foreground text-sm">App offline schalten</span>
          <button
            onClick={() => save({ maintenance_mode: !settings.maintenance_mode })}
            disabled={saving}
            className={`relative w-11 h-6 rounded-full transition-colors ${settings.maintenance_mode ? 'bg-primary' : 'bg-muted-foreground/30'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${settings.maintenance_mode ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div>
          <label className="text-muted-foreground text-xs mb-1 block">Wartungsnachricht (optional)</label>
          <textarea
            value={settings.maintenance_message || ''}
            onChange={(e) => setSettings((prev) => ({ ...prev, maintenance_message: e.target.value }))}
            placeholder="z.B. Wir führen Wartungsarbeiten durch..."
            rows={2}
            className="w-full bg-background border border-border text-foreground text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-primary resize-none"
          />
          <button
            onClick={() => save({ maintenance_message: settings.maintenance_message })}
            disabled={saving}
            className="mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-foreground/80 text-sm hover:bg-muted/80 transition-colors"
          >
            <Save size={14} /> Nachricht speichern
          </button>
        </div>
      </div>

      {/* Registration */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h2 className="text-foreground text-base font-semibold mb-1">Nutzerregistrierung</h2>
        <p className="text-muted-foreground text-sm mb-4">Legt fest, ob neue Nutzer sich selbst registrieren können.</p>
        <div className="flex items-center justify-between py-2">
          <span className="text-foreground text-sm">Registrierung erlauben</span>
          <button
            onClick={() => save({ registration_enabled: !settings.registration_enabled })}
            disabled={saving}
            className={`relative w-11 h-6 rounded-full transition-colors ${settings.registration_enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${settings.registration_enabled ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>
    </div>
  );
}