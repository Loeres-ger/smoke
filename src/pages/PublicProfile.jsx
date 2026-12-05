import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, UserPlus, Loader2 } from 'lucide-react';
import ProfileHeader from '@/components/gamification/ProfileHeader';
import { getProgressPercent } from '@/lib/gamification';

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
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
    </div>;
  }

  if (!data) {
    return <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <p className="text-muted-foreground mb-4">Profil nicht gefunden oder privat.</p>
      <button onClick={() => navigate(-1)} className="text-primary">Zurück</button>
    </div>;
  }

  const profile = data.profile;
  const progress = getProgressPercent(profile.points || 0, profile.rank, profile.nextRank);
  const isSelf = user?.id === userId;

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

        {profile.items?.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-5">
            <h3 className="text-foreground font-semibold mb-3">Erworbene Titel</h3>
            <div className="flex flex-wrap gap-2">
              {profile.items.map((item) => (
                <span key={item.id} className="inline-flex items-center gap-1.5 bg-background px-3 py-1.5 rounded-lg text-sm text-foreground/80">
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
            className="w-full bg-primary text-primary-foreground py-3 rounded-full font-medium disabled:opacity-40 flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <><UserPlus size={18} /> Freund hinzufügen</>}
          </button>
        )}
        {isFriend && !isSelf && (
          <div className="w-full bg-muted/60 text-muted-foreground py-3 rounded-lg font-medium text-center text-sm">
            Bereits befreundet
          </div>
        )}
      </div>
    </div>
  );
}