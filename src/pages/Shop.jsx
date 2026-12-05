import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Loader2, Check } from 'lucide-react';
import { formatNumber } from '@/lib/gamification';
import CaseCard from '@/components/shop/CaseCard';
import PackOpening from '@/components/shop/PackOpening';
import StubIcon from '@/components/shop/StubIcon';

export default function Shop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  // { id, pack, result } while a pack is being opened; result is null until drawn.
  const [opening, setOpening] = useState(null);

  const loadData = async () => {
    try {
      const [itemsRes, profileRes] = await Promise.all([
        api.entities.ShopItem.filter({ active: true }, 'sort_order'),
        user ? api.functions.invoke('getUserProfile', {}) : Promise.resolve(null),
      ]);
      setItems(itemsRes);
      if (profileRes) setProfile(profileRes.data.profile);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const ownedCounts = new Map();
  for (const i of profile?.items || []) ownedCounts.set(i.shop_item_id, (ownedCounts.get(i.shop_item_id) || 0) + 1);
  const packs = items.filter((i) => i.type === 'case');
  const titles = items.filter((i) => i.type !== 'case' && !i.case_id);
  const coins = profile?.coins || 0;

  const handleBuy = async (item) => {
    setBuying(item.id);
    try {
      await api.functions.invoke('purchaseShopItem', { shop_item_id: item.id });
      toast({ title: 'Gekauft!', description: item.name });
      loadData();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Kauf fehlgeschlagen', variant: 'destructive' });
    } finally { setBuying(null); }
  };

  const handleOpen = async (pack) => {
    if (coins < pack.price) {
      toast({ title: 'Nicht genug Kippenstummel', description: 'Melde Automaten auf der Karte, um neue zu sammeln.' });
      return;
    }
    const id = Date.now();
    setOpening({ id, pack, result: null });
    try {
      const res = await api.functions.invoke('openCase', { case_id: pack.id });
      setOpening((o) => (o?.id === id ? { ...o, result: res.data } : o));
      setProfile((p) => p && { ...p, coins: res.data.newCoins });
    } catch (err) {
      setOpening(null);
      toast({ title: err.response?.data?.error || 'Öffnen fehlgeschlagen', variant: 'destructive' });
    }
  };

  const closeOpening = () => {
    setOpening(null);
    loadData();
  };

  const handleSelect = async (shop_item_id) => {
    try {
      await api.functions.invoke('selectTitle', { shop_item_id });
      loadData();
    } catch (err) {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
    </div>;
  }

  return (
    <div className="min-h-screen bg-background pb-24 pt-[calc(env(safe-area-inset-top)_+_1rem)]">
      <div className="mx-auto max-w-lg space-y-5 px-4">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} aria-label="Zurück"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <ArrowLeft size={22} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Kiosk</h1>
            <p className="text-xs text-muted-foreground">Schachteln öffnen, Titel sammeln, tauschen.</p>
          </div>
          {profile && (
            <div className="ml-auto flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 shadow-sm"
              title="Kippenstummel">
              <StubIcon className="h-5 w-5" />
              <span className="text-sm font-bold tabular-nums text-foreground">{formatNumber(coins)}</span>
            </div>
          )}
        </div>

        {!user && <p className="py-8 text-center text-sm text-muted-foreground">Bitte anmelden, um im Kiosk zu stöbern.</p>}

        {packs.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sammler-Schachteln</h2>
            {packs.map((pack) => (
              <CaseCard
                key={pack.id}
                pack={pack}
                titles={items.filter((t) => t.case_id === pack.id)}
                ownedCounts={ownedCounts}
                onOpen={handleOpen}
                loading={opening?.pack.id === pack.id && !opening.result}
                disabled={!user}
              />
            ))}
          </section>
        )}

        {titles.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Titel</h2>
            {titles.map((item) => {
              const owned = ownedCounts.has(item.id);
              const selected = profile?.selected_item_id === item.id;
              return (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">
                    {item.icon || '🚬'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-foreground">{item.name}</h3>
                    {item.description && <p className="truncate text-xs text-muted-foreground">{item.description}</p>}
                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-primary">
                      <StubIcon className="h-3.5 w-3.5" /> {item.price}
                    </p>
                  </div>
                  {owned ? (
                    <button
                      onClick={() => handleSelect(selected ? '' : item.id)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                        selected ? 'border border-primary bg-primary/15 text-primary' : 'bg-muted text-foreground hover:bg-muted/70'
                      }`}
                    >
                      {selected ? <><Check size={14} className="mr-1 inline" />Aktiv</> : 'Auswählen'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={buying === item.id || !user}
                      className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform active:scale-95 disabled:opacity-40"
                    >
                      {buying === item.id ? <Loader2 size={14} className="animate-spin" /> : 'Kaufen'}
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </div>

      {opening && (
        <PackOpening
          key={opening.id}
          pack={opening.pack}
          result={opening.result}
          onClose={closeOpening}
          onAgain={() => handleOpen(opening.pack)}
          canAgain={coins >= opening.pack.price}
        />
      )}
    </div>
  );
}
