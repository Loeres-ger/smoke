import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { ChevronLeft } from 'lucide-react';
import AccountSection from '@/components/settings/AccountSection';
import AppearanceSection from '@/components/settings/AppearanceSection';
import MapSection from '@/components/settings/MapSection';
import { LegalLinks } from '@/components/legal/LegalPage';

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
          <button onClick={() => navigate(-1)} className="text-foreground/70 hover:text-foreground -ml-1 p-1">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-foreground text-lg font-semibold">Einstellungen</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-8 pb-24">
        {user && <AccountSection user={user} />}
        <AppearanceSection />
        {user && <MapSection user={user} />}
        <div>
          <h2 className="text-foreground text-lg font-semibold mb-4">Datenschutz & Rechtliches</h2>
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-muted-foreground text-sm leading-relaxed">
              Smoke setzt keine Cookies und nutzt kein Tracking. Dein Konto kannst du oben unter „Account“ jederzeit
              vollständig löschen.
            </p>
            <LegalLinks className="mt-3 text-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}