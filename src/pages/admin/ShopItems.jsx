import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CASE_COLORS = [
  { value: 'blue', label: 'Blau' },
  { value: 'purple', label: 'Lila' },
  { value: 'rainbow', label: 'Regenbogen' },
];

export default function AdminShopItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.entities.ShopItem.list('sort_order');
      setItems(data);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const cases = items.filter((i) => i.type === 'case');

  const handleSave = async (item) => {
    try {
      if (item.id) await api.entities.ShopItem.update(item.id, item);
      else await api.entities.ShopItem.create(item);
      toast({ title: 'Gespeichert' });
      setEditing(null);
      load();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Artikel wirklich löschen?')) return;
    try {
      await api.entities.ShopItem.delete(id);
      toast({ title: 'Gelöscht' });
      load();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  const toggleActive = async (item) => {
    try {
      await api.entities.ShopItem.update(item.id, { active: !item.active });
      load();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-foreground text-xl font-bold">Shop-Artikel</h1>
        <button onClick={() => setEditing({ name: '', description: '', price: 10, type: 'title', icon: '🚬', sort_order: items.length, active: true, rarity: 1, case_id: '', case_color: 'blue' })}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-full flex items-center gap-2 text-sm hover:bg-primary/90">
          <Plus size={16} /> Neuer Artikel
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="bg-muted rounded-lg p-4 flex items-center gap-4">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-medium">
                  {item.name}
                  <span className={`ml-2 text-[10px] px-2 py-0.5 rounded uppercase tracking-wide ${item.type === 'case' ? 'bg-[#8B5CF6]/20 text-[#C084FC]' : 'bg-primary/15 text-primary'}`}>
                    {item.type === 'case' ? 'Schachtel' : 'Titel'}
                  </span>
                </p>
                <p className="text-muted-foreground text-sm">
                  {item.description} · {item.price} Stummel
                  {item.type === 'title' && item.case_id && ` · 1 aus ${item.rarity || 1}`}
                  {item.type === 'case' && ` · ${items.filter((t) => t.case_id === item.id).length} Sammlerstücke`}
                </p>
              </div>
              <button onClick={() => toggleActive(item)}
                className={`text-xs px-3 py-1 rounded shrink-0 ${item.active ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-muted/60 text-muted-foreground'}`}>
                {item.active ? 'Aktiv' : 'Inaktiv'}
              </button>
              <button onClick={() => setEditing(item)} className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0">
                <Edit2 size={16} />
              </button>
              <button onClick={() => handleDelete(item.id)} className="w-9 h-9 flex items-center justify-center text-red-600 dark:text-red-400/60 hover:text-red-400 shrink-0">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && <ItemEditor item={editing} cases={cases} onSave={handleSave} onClose={() => setEditing(null)} />}
    </div>
  );
}

function ItemEditor({ item, cases, onSave, onClose }) {
  const [name, setName] = useState(item.name || '');
  const [description, setDescription] = useState(item.description || '');
  const [price, setPrice] = useState(item.price || 0);
  const [icon, setIcon] = useState(item.icon || '🚬');
  const [sortOrder, setSortOrder] = useState(item.sort_order || 0);
  const [active, setActive] = useState(item.active !== false);
  const [type, setType] = useState(item.type || 'title');
  const [rarity, setRarity] = useState(item.rarity || 1);
  const [caseId, setCaseId] = useState(item.case_id || 'none');
  const [caseColor, setCaseColor] = useState(item.case_color || 'blue');

  const availableCases = cases.filter((c) => c.id !== item.id);

  const handleSave = () => {
    onSave({
      ...item,
      name,
      description,
      price,
      icon,
      sort_order: sortOrder,
      active,
      type,
      rarity: type === 'title' ? Number(rarity) || 1 : 1,
      case_id: type === 'title' && caseId !== 'none' ? caseId : '',
      case_color: type === 'case' ? caseColor : '',
    });
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-card rounded-2xl border border-border p-6 max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-none">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-foreground font-bold">{item.id ? 'Artikel bearbeiten' : 'Neuer Artikel'}</h2>
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground -mr-2">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Art</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-full bg-background text-foreground border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Titel</SelectItem>
                <SelectItem value="case">Sammler-Schachtel</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Beschreibung</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Icon/Emoji</label>
            <input value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Preis (Kippenstummel)</label>
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>

          {type === 'case' && (
            <div>
              <label className="text-muted-foreground text-sm mb-1 block">Schachtel-Farbe</label>
              <Select value={caseColor} onValueChange={setCaseColor}>
                <SelectTrigger className="w-full bg-background text-foreground border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CASE_COLORS.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'title' && (
            <>
              <div>
                <label className="text-muted-foreground text-sm mb-1 block">Seltenheit (1 aus X) — höher = seltener</label>
                <input type="number" min="1" value={rarity} onChange={(e) => setRarity(Number(e.target.value))} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
              </div>
              <div>
                <label className="text-muted-foreground text-sm mb-1 block">Sammler-Schachtel</label>
                <Select value={caseId} onValueChange={setCaseId}>
                  <SelectTrigger className="w-full bg-background text-foreground border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Direkt kaufbar</SelectItem>
                    {availableCases.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-muted-foreground/70 text-xs mt-1">Titel in einer Schachtel sind nicht direkt kaufbar, sondern nur als Zufallstreffer.</p>
              </div>
            </>
          )}

          <div>
            <label className="text-muted-foreground text-sm mb-1 block">Sortierung</label>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full bg-background text-foreground px-3 py-2.5 rounded-lg border border-border" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4 accent-[#FF8A00]" />
            <span className="text-muted-foreground text-sm">Aktiv</span>
          </label>
          <button onClick={handleSave}
            className="w-full bg-primary text-primary-foreground py-2.5 rounded-full font-medium hover:bg-primary/90">
            Speichern
          </button>
        </div>
      </div>
    </div>
  );
}