import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Search, UserPlus, Check, X, Loader2, UserMinus } from 'lucide-react';

export default function Friends() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('friends');
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const [f1, f2, inc, out] = await Promise.all([
        api.entities.Friendship.filter({ created_by_id: user.id }),
        api.entities.Friendship.filter({ friend_id: user.id }),
        api.entities.FriendshipRequest.filter({ to_id: user.id, status: 'pending' }),
        api.entities.FriendshipRequest.filter({ created_by_id: user.id, status: 'pending' }),
      ]);
      const allFriends = [
        ...f1.map((f) => ({ id: f.id, friend_id: f.friend_id, username: f.friend_username })),
        ...f2.map((f) => ({ id: f.id, friend_id: f.created_by_id, username: f.friend_username, reverse: true })),
      ];
      setFriends(allFriends);
      setIncoming(inc);
      setOutgoing(out);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleSearch = async (q) => {
    setSearchQuery(q);
    if (q.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await api.functions.invoke('searchUsers', { query: q });
      setSearchResults(res.data.users);
    } catch (err) { /* ignore */ } finally { setSearching(false); }
  };

  const handleSendRequest = async (to_user_id) => {
    try {
      await api.functions.invoke('sendFriendRequest', { to_user_id });
      toast({ title: 'Anfrage gesendet' });
      loadData();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
    }
  };

  const handleRespond = async (request_id, accept) => {
    try {
      await api.functions.invoke('respondFriendRequest', { request_id, accept });
      toast({ title: accept ? 'Freund hinzugefügt!' : 'Anfrage abgelehnt' });
      loadData();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  const handleRemove = async (friend_user_id) => {
    try {
      await api.functions.invoke('removeFriend', { friend_user_id });
      toast({ title: 'Freund entfernt' });
      loadData();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0E1013] flex flex-col items-center justify-center p-6">
        <p className="text-white/60 mb-4">Bitte anmelden.</p>
        <button onClick={() => navigate('/login')} className="bg-[#FF8A00] text-white px-6 py-2.5 rounded-lg">Anmelden</button>
      </div>
    );
  }

  const tabs = [
    { id: 'friends', label: `Freunde (${friends.length})` },
    { id: 'requests', label: `Anfragen (${incoming.length})` },
    { id: 'search', label: 'Suchen' },
  ];

  return (
    <div className="min-h-screen bg-[#0E1013] pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-lg font-bold">Freunde</h1>
        </div>

        <div className="flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-[#FF8A00] text-white' : 'bg-[#1F2228] text-white/60'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
          </div>
        ) : tab === 'friends' ? (
          <div className="space-y-2">
            {friends.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-8">Noch keine Freunde. Suche nach Benutzernamen!</p>
            ) : friends.map((f) => (
              <div key={f.id} className="bg-[#1F2228] rounded-xl p-3 flex items-center gap-3">
                <button onClick={() => navigate(`/u/${f.friend_id}`)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                    {f.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-white text-sm font-medium truncate">{f.username}</span>
                </button>
                <button onClick={() => handleRemove(f.friend_id)} className="w-9 h-9 flex items-center justify-center text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg">
                  <UserMinus size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : tab === 'requests' ? (
          <div className="space-y-3">
            {incoming.length > 0 && (
              <>
                <p className="text-white/40 text-xs uppercase tracking-wide">Eingehend</p>
                {incoming.map((r) => (
                  <div key={r.id} className="bg-[#1F2228] rounded-xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                      {r.to_username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-white text-sm font-medium flex-1 truncate">{r.to_username}</span>
                    <button onClick={() => handleRespond(r.id, true)} className="w-9 h-9 flex items-center justify-center bg-[#FF8A00]/20 text-[#FF8A00] rounded-lg hover:bg-[#FF8A00]/30">
                      <Check size={16} />
                    </button>
                    <button onClick={() => handleRespond(r.id, false)} className="w-9 h-9 flex items-center justify-center bg-white/5 text-white/40 rounded-lg hover:bg-white/10">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </>
            )}
            {outgoing.length > 0 && (
              <>
                <p className="text-white/40 text-xs uppercase tracking-wide mt-4">Ausgehend</p>
                {outgoing.map((r) => (
                  <div key={r.id} className="bg-[#1F2228] rounded-xl p-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 font-bold shrink-0">
                      {r.to_username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-white/60 text-sm flex-1 truncate">{r.to_username}</span>
                    <span className="text-white/30 text-xs">Ausstehend</span>
                  </div>
                ))}
              </>
            )}
            {incoming.length === 0 && outgoing.length === 0 && (
              <p className="text-white/40 text-sm text-center py-8">Keine Anfragen.</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center bg-[#1F2228] rounded-lg px-3 h-11">
              <Search size={18} className="text-white/40" />
              <input
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Benutzername suchen..."
                className="flex-1 bg-transparent text-white text-sm px-2 focus:outline-none"
              />
              {searching && <Loader2 size={16} className="text-white/40 animate-spin" />}
            </div>
            {searchResults.map((u) => (
              <div key={u.user_id} className="bg-[#1F2228] rounded-xl p-3 flex items-center gap-3">
                <button onClick={() => navigate(`/u/${u.user_id}`)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                    {u.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-white text-sm font-medium truncate">{u.username}</span>
                </button>
                <button onClick={() => handleSendRequest(u.user_id)} className="w-9 h-9 flex items-center justify-center bg-[#FF8A00]/20 text-[#FF8A00] rounded-lg hover:bg-[#FF8A00]/30">
                  <UserPlus size={16} />
                </button>
              </div>
            ))}
            {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
              <p className="text-white/40 text-sm text-center py-4">Keine Nutzer gefunden.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}