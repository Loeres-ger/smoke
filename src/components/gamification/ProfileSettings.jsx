import React, { useState } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

export default function ProfileSettings({ profile, onUpdate }) {
  const [city, setCity] = useState(profile.city || '');
  const [region, setRegion] = useState(profile.region || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [visible, setVisible] = useState(profile.profile_visible !== false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.entities.UserProfile.update(profile.id, {
        city, region, bio, profile_visible: visible,
      });
      toast({ title: 'Einstellungen gespeichert' });
      onUpdate();
    } catch (err) {
      toast({ title: 'Fehler beim Speichern', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="text-muted-foreground text-sm mb-1 block">Stadt (für lokales Ranking)</label>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="z.B. Berlin"
          className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border focus:outline-none text-sm" />
      </div>
      <div>
        <label className="text-muted-foreground text-sm mb-1 block">Region</label>
        <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="z.B. Berlin"
          className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border focus:outline-none text-sm" />
      </div>
      <div>
        <label className="text-muted-foreground text-sm mb-1 block">Bio</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Kurze Beschreibung" rows={2}
          className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border focus:outline-none resize-none text-sm select-text" />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)}
          className="w-4 h-4 accent-[#FF8A00]" />
        <span className="text-muted-foreground text-sm">Profil öffentlich sichtbar</span>
      </label>
      <button onClick={handleSave} disabled={saving}
        className="w-full bg-primary text-primary-foreground py-2.5 rounded-full font-medium disabled:opacity-40 flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors text-sm">
        {saving && <Loader2 size={16} className="animate-spin" />} Speichern
      </button>
    </div>
  );
}