import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Users, ShoppingBag, Trophy } from 'lucide-react';
import UsernameSetup from '@/components/gamification/UsernameSetup';
import ProfileHeader from '@/components/gamification/ProfileHeader';
import ProgressBar from '@/components/gamification/ProgressBar';
import TitleSelector from '@/components/gamification/TitleSelector';
import ProfileSettings from '@/components/gamification/ProfileSettings';
import { getProgressPercent, formatNumber } from '@/lib/gamification';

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
      <div className="min-h-screen bg-[#0E1013] flex flex-col items-center justify-center p-6">
        <p className="text-white/60 mb-4">Bitte anmelden, um dein Profil zu sehen.</p>
        <button onClick={() => navigate('/login')} className="bg-[#FF8A00] text-white px-6 py-2.5 rounded-lg">Anmelden</button>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen bg-[#0E1013] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
    </div>;
  }

  if (needsUsername) {
    return <div className="min-h-screen bg-[#0E1013] pt-20"><UsernameSetup onSuccess={loadProfile} /></div>;
  }

  const profile = profileData?.profile;
  const progress = getProgressPercent(profile.points || 0, profile.rank, profile.nextRank);

  return (
    <div className="min-h-screen bg-[#0E1013] pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-lg font-bold">Profil</h1>
        </div>

        <ProfileHeader profile={profile} rank={profile.rank} />

        <div className="bg-[#1F2228] rounded-xl p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/80 font-medium">{profile.rank?.name}</span>
            {profile.nextRank && <span className="text-white/40">{formatNumber(profile.points)} / {formatNumber(profile.nextRank.min_points)}</span>}
          </div>
          <ProgressBar percent={progress} />
          {profile.nextRank && <p className="text-white/40 text-xs mt-2">Noch {formatNumber(profile.nextRank.min_points - profile.points)} Punkte bis {profile.nextRank.name}</p>}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => navigate('/friends')} className="bg-[#1F2228] rounded-xl p-4 flex flex-col items-center gap-1 hover:bg-[#2A2D33] transition-colors">
            <Users size={20} className="text-[#FF8A00]" /><span className="text-white/60 text-xs">Freunde</span>
          </button>
          <button onClick={() => navigate('/shop')} className="bg-[#1F2228] rounded-xl p-4 flex flex-col items-center gap-1 hover:bg-[#2A2D33] transition-colors">
            <ShoppingBag size={20} className="text-[#FF8A00]" /><span className="text-white/60 text-xs">Shop</span>
          </button>
          <button onClick={() => navigate('/leaderboard')} className="bg-[#1F2228] rounded-xl p-4 flex flex-col items-center gap-1 hover:bg-[#2A2D33] transition-colors">
            <Trophy size={20} className="text-[#FF8A00]" /><span className="text-white/60 text-xs">Ranking</span>
          </button>
        </div>

        <div className="bg-[#1F2228] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-3">Meine Titel</h3>
          <TitleSelector items={profile.items} selectedItemId={profile.selected_item_id} onSelect={handleSelectTitle} />
        </div>

        <div className="bg-[#1F2228] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-3">Einstellungen</h3>
          <ProfileSettings profile={profile} onUpdate={loadProfile} />
        </div>
      </div>
    </div>
  );
}