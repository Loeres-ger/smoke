import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, UserPlus, Loader2 } from 'lucide-react';
import ProfileHeader from '@/components/gamification/ProfileHeader';
import ProgressBar from '@/components/gamification/ProgressBar';
import { getProgressPercent, formatNumber } from '@/lib/gamification';

export default function PublicProfile() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFriend, setIsFriend] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.functions.invoke('getUserProfile', { user_id: userId });
        setData(res.data);
        if (user) {
          const f1 = await api.entities.Friendship.filter({ created_by_id: user.id, friend_id: userId });
          const f2 = await api.entities.Friendship.filter({ created_by_id: userId, friend_id: user.id });
          setIsFriend(f1.length > 0 || f2.length > 0);
        }
      } catch (err) { /* ignore */ } finally { setLoading(false); }
    };
    load();
  }, [userId]);

  const handleAddFriend = async () => {
    setSending(true);
    try {
      await api.functions.invoke('sendFriendRequest', { to_user_id: userId });
      toast({ title: 'Freundschaftsanfrage gesendet' });
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
    } finally { setSending(false); }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0E1013] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
    </div>;
  }

  if (!data) {
    return <div className="min-h-screen bg-[#0E1013] flex flex-col items-center justify-center p-6">
      <p className="text-white/60 mb-4">Profil nicht gefunden oder privat.</p>
      <button onClick={() => navigate(-1)} className="text-[#FF8A00]">Zurück</button>
    </div>;
  }

  const profile = data.profile;
  const progress = getProgressPercent(profile.points || 0, profile.rank, profile.nextRank);
  const isSelf = user?.id === userId;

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
        </div>

        {profile.selectedTitle && (
          <div className="bg-[#1F2228] rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">{profile.selectedTitle.icon || '🚬'}</span>
            <div>
              <p className="text-white/40 text-xs">Ausgewählter Titel</p>
              <p className="text-white font-medium">{profile.selectedTitle.name}</p>
            </div>
          </div>
        )}

        {profile.items?.length > 0 && (
          <div className="bg-[#1F2228] rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3">Erworbene Titel</h3>
            <div className="flex flex-wrap gap-2">
              {profile.items.map((item) => (
                <span key={item.id} className="inline-flex items-center gap-1.5 bg-[#0E1013] px-3 py-1.5 rounded-lg text-sm text-white/80">
                  {item.shop_item_icon && <span>{item.shop_item_icon}</span>}
                  {item.shop_item_name}
                </span>
              ))}
            </div>
          </div>
        )}

        {!isSelf && user && !isFriend && (
          <button
            onClick={handleAddFriend}
            disabled={sending}
            className="w-full bg-[#FF8A00] text-white py-3 rounded-lg font-medium disabled:opacity-40 flex items-center justify-center gap-2 hover:bg-[#FF9D1A] transition-colors"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <><UserPlus size={18} /> Freund hinzufügen</>}
          </button>
        )}
        {isFriend && !isSelf && (
          <div className="w-full bg-white/5 text-white/60 py-3 rounded-lg font-medium text-center text-sm">
            Bereits befreundet
          </div>
        )}
      </div>
    </div>
  );
}