import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function AdminRanks() {
  const [ranks, setRanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.entities.Rank.list('sort_order');
      setRanks(data);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (rank) => {
    try {
      if (rank.id) await api.entities.Rank.update(rank.id, rank);
      else await api.entities.Rank.create(rank);
      toast({ title: 'Gespeichert' });
      setEditing(null);
      load();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Rang wirklich löschen?')) return;
    try {
      await api.entities.Rank.delete(id);
      toast({ title: 'Gelöscht' });
      load();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white text-xl font-bold">Ränge</h1>
        <button onClick={() => setEditing({ name: '', min_points: 0, icon: '🚬', sort_order: ranks.length, active: true })}
          className="bg-[#FF8A00] text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-[#FF9D1A]">
          <Plus size={16} /> Neuer Rang
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {ranks.map((r) => (
            <div key={r.id} className="bg-[#14171B] rounded-lg p-4 flex items-center gap-4">
              <span className="text-2xl">{r.icon}</span>
              <div className="flex-1">
                <p className="text-white font-medium">{r.name}</p>
                <p className="text-white/40 text-sm">{r.min_points} Punkte · Sortierung {r.sort_order}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${r.active ? 'bg-green-500/15 text-green-400' : 'bg-white/5 text-white/40'}`}>
                {r.active ? 'Aktiv' : 'Inaktiv'}
              </span>
              <button onClick={() => setEditing(r)} className="w-9 h-9 flex items-center justify-center text-white/40 hover:text-white">
                <Edit2 size={16} />
              </button>
              <button onClick={() => handleDelete(r.id)} className="w-9 h-9 flex items-center justify-center text-red-400/60 hover:text-red-400">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && <RankEditor rank={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
    </div>
  );
}

function RankEditor({ rank, onSave, onClose }) {
  const [name, setName] = useState(rank.name || '');
  const [minPoints, setMinPoints] = useState(rank.min_points || 0);
  const [icon, setIcon] = useState(rank.icon || '🚬');
  const [sortOrder, setSortOrder] = useState(rank.sort_order || 0);
  const [active, setActive] = useState(rank.active !== false);

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-[#1F2228] rounded-xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold">{rank.id ? 'Rang bearbeiten' : 'Neuer Rang'}</h2>
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center text-white/40 hover:text-white -mr-2">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-white/40 text-sm mb-1 block">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <div>
            <label className="text-white/40 text-sm mb-1 block">Icon/Emoji</label>
            <input value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <div>
            <label className="text-white/40 text-sm mb-1 block">Min. Punkte</label>
            <input type="number" value={minPoints} onChange={(e) => setMinPoints(Number(e.target.value))} className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <div>
            <label className="text-white/40 text-sm mb-1 block">Sortierung</label>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full bg-[#0E1013] text-white px-3 py-2.5 rounded-lg border border-white/10" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4 accent-[#FF8A00]" />
            <span className="text-white/60 text-sm">Aktiv</span>
          </label>
          <button onClick={() => onSave({ ...rank, name, min_points: minPoints, icon, sort_order: sortOrder, active })}
            className="w-full bg-[#FF8A00] text-white py-2.5 rounded-lg font-medium hover:bg-[#FF9D1A]">
            Speichern
          </button>
        </div>
      </div>
    </div>
  );
}