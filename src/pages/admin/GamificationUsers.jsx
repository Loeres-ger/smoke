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
      <h1 className="text-foreground text-xl font-bold mb-6">Nutzer</h1>

      <div className="flex items-center bg-muted rounded-lg px-3 h-11 mb-4 max-w-md">
        <Search size={18} className="text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Benutzername suchen..."
          className="flex-1 bg-transparent text-foreground text-sm px-2 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => setSelected(p)}
              className="w-full bg-muted rounded-lg p-3 flex items-center gap-3 hover:bg-card transition-colors text-left">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                {p.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-sm font-medium truncate">{p.username}</p>
                <p className="text-muted-foreground text-xs">{p.points} Punkte · {p.coins} Stummel</p>
              </div>
              {userMap.get(p.created_by_id)?.role === 'admin' && (
                <span className="text-[10px] uppercase tracking-wide text-primary font-semibold shrink-0">Admin</span>
              )}
              {p.city && <span className="text-muted-foreground/70 text-xs">{p.city}</span>}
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
      <div className="relative bg-card rounded-2xl border border-border p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-foreground font-bold">{profile.username}</h2>
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground -mr-2">
            <X size={20} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-background rounded-lg p-3 text-center">
            <p className="text-primary text-xl font-bold">{profile.points}</p>
            <p className="text-muted-foreground text-xs">Punkte</p>
          </div>
          <div className="bg-background rounded-lg p-3 text-center">
            <p className="text-primary text-xl font-bold">{profile.coins}</p>
            <p className="text-muted-foreground text-xs">Kippenstummel</p>
          </div>
        </div>
        {targetUser && (
          <div className="mb-4">
            <button
              onClick={toggleRole}
              disabled={isSelf || savingRole}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 ${
                role === 'admin'
                  ? 'bg-primary/15 text-primary border border-primary'
                  : 'bg-muted/60 text-foreground/70 hover:bg-muted'
              }`}
            >
              <Shield size={16} />
              {savingRole ? 'Wird gespeichert...' : role === 'admin' ? 'Adminrechte entziehen' : 'Zum Admin machen'}
            </button>
            {isSelf && <p className="text-muted-foreground/70 text-xs mt-1.5">Du kannst deine eigenen Rechte nicht ändern.</p>}
          </div>
        )}
        <div className="space-y-3">
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Punkte ändern (+/-)</label>
            <input type="number" value={pointsDelta} onChange={(e) => setPointsDelta(e.target.value)}
              className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Kontostand (Kippenstummel)</label>
            <div className="flex items-center gap-2">
              <input type="number" value={coinsValue} onChange={(e) => setCoinsValue(e.target.value)}
                className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
              {coinsDelta !== 0 && (
                <span className={`text-sm font-semibold shrink-0 ${coinsDelta > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {coinsDelta > 0 ? '+' : ''}{coinsDelta}
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Grund</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Begründung"
              className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <button onClick={handleSave} disabled={saving}
            className="w-full bg-primary text-primary-foreground py-2.5 rounded-full font-medium disabled:opacity-40 hover:bg-primary/90">
            {saving ? 'Wird gespeichert...' : 'Speichern'}
          </button>
        </div>
      </div>
    </div>
  );
}