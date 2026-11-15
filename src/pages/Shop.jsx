import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Loader2, Check, Coins } from 'lucide-react';
import { formatNumber } from '@/lib/gamification';
import CaseCard from '@/components/shop/CaseCard';
import CaseReveal from '@/components/shop/CaseReveal';

export default function Shop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  const [opening, setOpening] = useState(null);
  const [reveal, setReveal] = useState(null);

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

  const ownedIds = new Set((profile?.items || []).map((i) => i.shop_item_id));
  const packs = items.filter((i) => i.type === 'case');
  const titles = items.filter((i) => i.type !== 'case' && !i.case_id);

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
    setOpening(pack.id);
    try {
      const res = await api.functions.invoke('openCase', { case_id: pack.id });
      setReveal(res.data);
      await loadData();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Öffnen fehlgeschlagen', variant: 'destructive' });
    } finally { setOpening(null); }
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
    return <div className="min-h-screen bg-[#0E1013] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
    </div>;
  }

  return (
    <div className="min-h-screen bg-[#0E1013] pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-lg font-bold">Shop</h1>
          {profile && (
            <div className="ml-auto flex items-center gap-1.5 bg-[#1F2228] px-3 py-1.5 rounded-lg">
              <Coins size={16} className="text-[#FF8A00]" />
              <span className="text-white font-bold text-sm">{formatNumber(profile.coins)}</span>
            </div>
          )}
        </div>

        {!user && <p className="text-white/40 text-sm text-center py-8">Bitte anmelden, um im Shop zu stöbern.</p>}

        {packs.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-white/40 text-xs uppercase tracking-wide font-semibold pt-1">Sammler-Schachteln</h2>
            {packs.map((pack) => (
              <CaseCard
                key={pack.id}
                pack={pack}
                onOpen={handleOpen}
                loading={opening === pack.id}
                disabled={!user}
              />
            ))}
          </div>
        )}

        {titles.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-white/40 text-xs uppercase tracking-wide font-semibold pt-1">Titel</h2>
            {titles.map((item) => {
              const owned = ownedIds.has(item.id);
              const selected = profile?.selected_item_id === item.id;
              return (
                <div key={item.id} className="bg-[#1F2228] rounded-xl p-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-[#0E1013] flex items-center justify-center text-2xl shrink-0">
                    {item.icon || '🚬'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm">{item.name}</h3>
                    {item.description && <p className="text-white/40 text-xs truncate">{item.description}</p>}
                    <p className="text-[#FF8A00] text-sm font-bold mt-1 flex items-center gap-1">
                      <Coins size={12} /> {item.price}
                    </p>
                  </div>
                  {owned ? (
                    <button
                      onClick={() => handleSelect(selected ? '' : item.id)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selected ? 'bg-[#FF8A00]/15 text-[#FF8A00] border border-[#FF8A00]' : 'bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {selected ? <><Check size={14} className="inline mr-1" />Aktiv</> : 'Auswählen'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={buying === item.id || !user}
                      className="px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-medium disabled:opacity-40 hover:bg-[#FF9D1A] transition-colors flex items-center gap-1.5"
                    >
                      {buying === item.id ? <Loader2 size={14} className="animate-spin" /> : 'Kauf'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CaseReveal result={reveal} onClose={() => setReveal(null)} />
    </div>
  );
}