import React, { useEffect, useState, useMemo } from 'react';
import { api } from '@/api/client';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Ban,
  CheckCircle2,
  HelpCircle,
  Cigarette,
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const REVIEW_STATUS_LABELS = {
  active: { label: 'Aktiv', cls: 'bg-[#FF8A00]/15 text-[#FF8A00]' },
  needs_review: { label: 'Zu überprüfen', cls: 'bg-yellow-500/15 text-yellow-400' },
  disabled: { label: 'Deaktiviert', cls: 'bg-red-500/15 text-red-400' },
};

const OP_STATUS_LABELS = {
  active: 'Aktiv',
  empty: 'Leer',
  defective: 'Defekt',
};

function formatDate(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
}

export default function Machines() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterReview, setFilterReview] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const pageSize = 20;

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.entities.VendingMachine.list('-created_date', 500);
      setMachines(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return machines.filter((m) => {
      if (filterReview !== 'all' && (m.review_status || 'active') !== filterReview) return false;
      if (filterSource !== 'all' && (m.source || 'user') !== filterSource) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${m.name || ''} ${m.id || ''} ${m.address || ''} ${m.operator || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [machines, search, filterReview, filterSource]);

  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageItems = filtered.slice(page * pageSize, page * pageSize + pageSize);

  const updateReviewStatus = async (m, status) => {
    setActionLoading(true);
    try {
      await api.entities.VendingMachine.update(m.id, { review_status: status });
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (m) => {
    if (!confirm('Diesen Automaten wirklich löschen?')) return;
    setActionLoading(true);
    try {
      await api.entities.VendingMachine.delete(m.id);
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-2xl font-semibold">Automaten</h1>
          <p className="text-white/40 text-sm mt-1">{filtered.length} Einträge</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 bg-[#FF8A00] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#FF9D1A] transition-colors"
        >
          <Plus size={18} /> Neuer Automat
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Suche Name, ID, Adresse…"
            className="w-full bg-[#14171B] border border-white/5 text-white placeholder:text-white/30 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#FF8A00]/50"
          />
        </div>
        <Select value={filterReview} onValueChange={(v) => { setFilterReview(v); setPage(0); }}>
          <SelectTrigger className="w-[160px] bg-[#14171B] border-white/5 text-white text-sm rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Freigaben</SelectItem>
            <SelectItem value="active">Aktiv</SelectItem>
            <SelectItem value="needs_review">Zu überprüfen</SelectItem>
            <SelectItem value="disabled">Deaktiviert</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterSource} onValueChange={(v) => { setFilterSource(v); setPage(0); }}>
          <SelectTrigger className="w-[140px] bg-[#14171B] border-white/5 text-white text-sm rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Quellen</SelectItem>
            <SelectItem value="osm">OSM</SelectItem>
            <SelectItem value="user">Nutzer</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-[#14171B] border border-white/5 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-7 h-7 text-[#FF8A00] animate-spin" />
          </div>
        ) : pageItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-white/40">
            <Cigarette size={32} className="mb-2 opacity-40" />
            Keine Automaten gefunden.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 text-xs uppercase border-b border-white/5">
                  <th className="text-left font-medium px-4 py-3">Name / ID</th>
                  <th className="text-left font-medium px-4 py-3">Koordinaten</th>
                  <th className="text-left font-medium px-4 py-3">Adresse</th>
                  <th className="text-left font-medium px-4 py-3">Betreiber</th>
                  <th className="text-left font-medium px-4 py-3">Betrieb</th>
                  <th className="text-left font-medium px-4 py-3">Freigabe</th>
                  <th className="text-left font-medium px-4 py-3">Quelle</th>
                  <th className="text-left font-medium px-4 py-3">Erstellt</th>
                  <th className="text-right font-medium px-4 py-3">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((m) => {
                  const rs = REVIEW_STATUS_LABELS[m.review_status || 'active'];
                  return (
                    <tr key={m.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{m.name || 'Unbenannt'}</p>
                        <p className="text-white/30 text-xs font-mono">{m.id?.slice(0, 8)}</p>
                      </td>
                      <td className="px-4 py-3 text-white/60 text-xs font-mono">
                        {m.latitude?.toFixed(5)}, {m.longitude?.toFixed(5)}
                      </td>
                      <td className="px-4 py-3 text-white/60">{m.address || '—'}</td>
                      <td className="px-4 py-3 text-white/60">{m.operator || '—'}</td>
                      <td className="px-4 py-3 text-white/60">{OP_STATUS_LABELS[m.status] || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${rs.cls}`}>{rs.label}</span>
                      </td>
                      <td className="px-4 py-3 text-white/60 capitalize">{m.source || 'user'}</td>
                      <td className="px-4 py-3 text-white/60 text-xs">{formatDate(m.created_date)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setEditing(m)} className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded transition-colors" title="Bearbeiten">
                            <Pencil size={15} />
                          </button>
                          {m.review_status !== 'disabled' && (
                            <button onClick={() => updateReviewStatus(m, 'disabled')} disabled={actionLoading} className="p-1.5 text-white/50 hover:text-red-400 hover:bg-white/10 rounded transition-colors" title="Deaktivieren">
                              <Ban size={15} />
                            </button>
                          )}
                          {m.review_status !== 'active' && (
                            <button onClick={() => updateReviewStatus(m, 'active')} disabled={actionLoading} className="p-1.5 text-white/50 hover:text-[#FF8A00] hover:bg-white/10 rounded transition-colors" title="Aktivieren">
                              <CheckCircle2 size={15} />
                            </button>
                          )}
                          {m.review_status !== 'needs_review' && (
                            <button onClick={() => updateReviewStatus(m, 'needs_review')} disabled={actionLoading} className="p-1.5 text-white/50 hover:text-yellow-400 hover:bg-white/10 rounded transition-colors" title="Zu überprüfen">
                              <HelpCircle size={15} />
                            </button>
                          )}
                          <button onClick={() => handleDelete(m)} disabled={actionLoading} className="p-1.5 text-white/50 hover:text-red-400 hover:bg-white/10 rounded transition-colors" title="Löschen">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-white/40 text-xs">Seite {page + 1} von {pageCount}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 rounded-lg text-sm bg-[#14171B] border border-white/5 text-white/70 disabled:opacity-30 hover:bg-white/5 transition-colors"
            >
              Zurück
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={page >= pageCount - 1}
              className="px-3 py-1.5 rounded-lg text-sm bg-[#14171B] border border-white/5 text-white/70 disabled:opacity-30 hover:bg-white/5 transition-colors"
            >
              Weiter
            </button>
          </div>
        </div>
      )}

      {(editing || creating) && (
        <MachineEditDialog
          machine={editing}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={load}
        />
      )}
    </div>
  );
}

function MachineEditDialog({ machine, onClose, onSaved }) {
  const isCreate = !machine;
  const [form, setForm] = useState({
    name: machine?.name || '',
    latitude: machine?.latitude || '',
    longitude: machine?.longitude || '',
    address: machine?.address || '',
    operator: machine?.operator || '',
    brand: machine?.brand || '',
    payment_cash: machine?.payment_cash ?? true,
    payment_card: machine?.payment_card ?? false,
    status: machine?.status || 'active',
    review_status: machine?.review_status || 'active',
    last_checked: machine?.last_checked || '',
    source: machine?.source || 'admin',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (form.latitude === '' || form.longitude === '') {
      setError('Koordinaten sind erforderlich.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };
      if (isCreate) {
        await api.entities.VendingMachine.create(payload);
      } else {
        await api.entities.VendingMachine.update(machine.id, payload);
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e.message || 'Fehler beim Speichern.');
    } finally {
      setSaving(false);
    }
  };

  const field = (label, key, type = 'text', opts = {}) => (
    <div>
      <label className="text-white/40 text-xs mb-1 block">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => set(key, type === 'number' ? e.target.value : e.target.value)}
        {...opts}
        className="w-full bg-[#0E1013] border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#FF8A00]/50"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-[2000] bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#14171B] border border-white/10 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 sticky top-0 bg-[#14171B]">
          <h2 className="text-white text-lg font-semibold">{isCreate ? 'Automat erstellen' : 'Automat bearbeiten'}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {field('Name', 'name')}
          <div className="grid grid-cols-2 gap-3">
            {field('Breitengrad', 'latitude', 'number', { step: 'any' })}
            {field('Längengrad', 'longitude', 'number', { step: 'any' })}
          </div>
          {field('Adresse', 'address')}
          <div className="grid grid-cols-2 gap-3">
            {field('Betreiber', 'operator')}
            {field('Marke', 'brand')}
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 block">Betriebsstatus</label>
            <Select value={form.status} onValueChange={(v) => set('status', v)}>
              <SelectTrigger className="w-full bg-[#0E1013] border-white/10 text-white text-sm rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Aktiv</SelectItem>
                <SelectItem value="empty">Leer</SelectItem>
                <SelectItem value="defective">Defekt</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 block">Freigabe-Status</label>
            <Select value={form.review_status} onValueChange={(v) => set('review_status', v)}>
              <SelectTrigger className="w-full bg-[#0E1013] border-white/10 text-white text-sm rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Aktiv</SelectItem>
                <SelectItem value="needs_review">Zu überprüfen</SelectItem>
                <SelectItem value="disabled">Deaktiviert</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {field('Letzte Überprüfung', 'last_checked', 'date')}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-white/70 text-sm cursor-pointer">
              <input type="checkbox" checked={form.payment_cash} onChange={(e) => set('payment_cash', e.target.checked)} className="accent-[#FF8A00]" />
              Barzahlung
            </label>
            <label className="flex items-center gap-2 text-white/70 text-sm cursor-pointer">
              <input type="checkbox" checked={form.payment_card} onChange={(e) => set('payment_card', e.target.checked)} className="accent-[#FF8A00]" />
              Kartenzahlung
            </label>
          </div>

          {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm">{error}</div>}
        </div>

        <div className="px-5 py-4 border-t border-white/5 flex gap-3 sticky bottom-0 bg-[#14171B]">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-sm bg-white/5 text-white/70 hover:bg-white/10 transition-colors">
            Abbrechen
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 rounded-lg text-sm bg-[#FF8A00] text-white font-medium hover:bg-[#FF9D1A] transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : null}
            {isCreate ? 'Erstellen' : 'Speichern'}
          </button>
        </div>
      </div>
    </div>
  );
}