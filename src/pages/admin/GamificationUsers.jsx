import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { Search, X, Shield } from 'lucide-react';

export default function AdminGamificationUsers() {
  const [profiles, setProfiles] = useState([]);
  const [users, setUsers] = useState([]);
  const [me, setMe] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [data, userList, currentUser] = await Promise.all([
        api.entities.UserProfile.list('-points', 100),
        api.entities.User.list(),
        api.auth.me(),
      ]);
      setProfiles(data);
      setUsers(userList);
      setMe(currentUser);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = profiles.filter((p) =>
    !search || p.username?.toLowerCase().includes(search.toLowerCase())
  );

  const userMap = new Map(users.map((u) => [u.id, u]));

  return (
    <div className="p-6">
      <h1 className="text-white text-xl font-bold mb-6">Nutzer</h1>

      <div className="flex items-center bg-[#14171B] rounded-lg px-3 h-11 mb-4 max-w-md">
        <Search size={18} className="text-white/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Benutzername suchen..."
          className="flex-1 bg-transparent text-white text-sm px-2 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => setSelected(p)}
              className="w-full bg-[#14171B] rounded-lg p-3 flex items-center gap-3 hover:bg-[#1F2228] transition-colors text-left">
              <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                {p.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{p.username}</p>
                <p className="text-white/40 text-xs">{p.points} Punkte · {p.coins} Stummel</p>
              </div>
              {userMap.get(p.created_by_id)?.role === 'admin' && (
                <span className="text-[10px] uppercase tracking-wide text-[#FF8A00] font-semibold shrink-0">Admin</span>
              )}
              {p.city && <span className="text-white/30 text-xs">{p.city}</span>}
            </button>
          ))}
        </div>
      )}

      {selected && (
        <AdjustModal
          profile={selected}
          targetUser={userMap.get(selected.created_by_id)}
          isSelf={me?.id === selected.created_by_id}
          onClose={() => setSelected(null)}
          onUpdated={load}
        />
      )}
    </div>
  );
}

function AdjustModal({ profile, targetUser, isSelf, onClose, onUpdated }) {
  const [pointsDelta, setPointsDelta] = useState(0);
  const [coinsValue, setCoinsValue] = useState(profile.coins || 0);
  const [reason, setReason] = useState('');
  const coinsDelta = (Number(coinsValue) || 0) - (profile.coins || 0);
  const [saving, setSaving] = useState(false);
  const [role, setRole] = useState(targetUser?.role || 'user');
  const [savingRole, setSavingRole] = useState(false);

  const toggleRole = async () => {
    const next = role === 'admin' ? 'user' : 'admin';
    setSavingRole(true);
    try {
      await api.entities.User.update(targetUser.id, { role: next });
      setRole(next);
      toast({ title: next === 'admin' ? 'Adminrechte vergeben' : 'Adminrechte entzogen' });
      onUpdated();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    } finally { setSavingRole(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.functions.invoke('adminAdjustPoints', {
        target_user_id: profile.created_by_id,
        points_delta: Number(pointsDelta) || 0,
        coins_delta: coinsDelta,
        reason: reason || 'Admin-Anpassung',
      });
      toast({ title: 'Anpassung gespeichert' });
      onClose();
      onUpdated();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-[#1F2228] rounded-xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold">{profile.username}</h2>
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center text-white/40 hover:text-white -mr-2">
            <X size={20} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#0E1013] rounded-lg p-3 text-center">
            <p className="text-[#FF8A00] text-xl font-bold">{profile.points}</p>
            <p className="text-white/40 text-xs">Punkte</p>
          </div>
          <div className="bg-[#0E1013] rounded-lg p-3 text-center">
            <p className="text-[#FF8A00] text-xl font-bold">{profile.coins}</p>
            <p className="text-white/40 text-xs">Kippenstummel</p>
          </div>
        </div>
        {targetUser && (
          <div className="mb-4">
            <button
              onClick={toggleRole}
              disabled={isSelf || savingRole}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 ${
                role === 'admin'
                  ? 'bg-[#FF8A00]/15 text-[#FF8A00] border border-[#FF8A00]'
                  : 'bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              <Shield size={16} />
              {savingRole ? 'Wird gespeichert...' : role === 'admin' ? 'Adminrechte entziehen' : 'Zum Admin machen'}
            </button>
            {isSelf && <p className="text-white/25 text-xs mt-1.5">Du kannst deine eigenen Rechte nicht ändern.</p>}
          </div>
        )}
        <div className="space-y-3">
          <div>
            <label className="text-white/40 text-sm mb-1 block">Punkte ändern (+/-)</label>
            <input type="number" value={pointsDelta} onChange={(e) => setPointsDelta(e.target.value)}
              className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <div>
            <label className="text-white/40 text-sm mb-1 block">Kontostand (Kippenstummel)</label>
            <div className="flex items-center gap-2">
              <input type="number" value={coinsValue} onChange={(e) => setCoinsValue(e.target.value)}
                className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
              {coinsDelta !== 0 && (
                <span className={`text-sm font-semibold shrink-0 ${coinsDelta > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {coinsDelta > 0 ? '+' : ''}{coinsDelta}
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="text-white/40 text-sm mb-1 block">Grund</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Begründung"
              className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <button onClick={handleSave} disabled={saving}
            className="w-full bg-[#FF8A00] text-white py-2.5 rounded-lg font-medium disabled:opacity-40 hover:bg-[#FF9D1A]">
            {saving ? 'Wird gespeichert...' : 'Speichern'}
          </button>
        </div>
      </div>
    </div>
  );
}