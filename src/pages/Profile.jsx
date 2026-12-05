import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Users, ShoppingBag, Trophy, Package } from 'lucide-react';
import UsernameSetup from '@/components/gamification/UsernameSetup';
import ProfileHeader from '@/components/gamification/ProfileHeader';
import TitleSelector from '@/components/gamification/TitleSelector';
import ProfileSettings from '@/components/gamification/ProfileSettings';
import { getProgressPercent } from '@/lib/gamification';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [needsUsername, setNeedsUsername] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.functions.invoke('getUserProfile', {});
      setProfileData(res.data);
      setNeedsUsername(false);
    } catch (err) {
      if (err.response?.status === 404) setNeedsUsername(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProfile(); }, []);

  const handleSelectTitle = async (shop_item_id) => {
    try {
      await api.functions.invoke('selectTitle', { shop_item_id });
      loadProfile();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <p className="text-muted-foreground mb-4">Bitte anmelden, um dein Profil zu sehen.</p>
        <button onClick={() => navigate('/login')} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-full">Anmelden</button>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
    </div>;
  }

  if (needsUsername) {
    return <div className="min-h-screen bg-background pt-20"><UsernameSetup onSuccess={loadProfile} /></div>;
  }

  const profile = profileData?.profile;
  const progress = getProgressPercent(profile.points || 0, profile.rank, profile.nextRank);

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-foreground text-lg font-bold">Profil</h1>
        </div>

        <ProfileHeader profile={profile} rank={profile.rank} nextRank={profile.nextRank} progress={progress} />

        <div className="grid grid-cols-4 gap-2">
          {[
            { to: '/inventory', label: 'Inventar', icon: Package },
            { to: '/friends', label: 'Freunde', icon: Users },
            { to: '/shop', label: 'Kiosk', icon: ShoppingBag },
            { to: '/leaderboard', label: 'Ranking', icon: Trophy },
          ].map(({ to, label, icon: Icon }) => (
            <button key={to} onClick={() => navigate(to)}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card px-2 py-3.5 transition-colors hover:bg-secondary active:scale-[0.97]">
              <Icon size={20} className="text-primary" />
              <span className="text-xs font-medium text-foreground/80">{label}</span>
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-border bg-card p-5">
          <h3 className="mb-3 font-semibold text-foreground">Meine Titel</h3>
          <TitleSelector items={profile.items} selectedItemId={profile.selected_item_id} onSelect={handleSelectTitle} />
        </div>

        <div className="rounded-3xl border border-border bg-card p-5">
          <h3 className="mb-3 font-semibold text-foreground">Einstellungen</h3>
          <ProfileSettings profile={profile} onUpdate={loadProfile} />
        </div>
      </div>
    </div>
  );
}