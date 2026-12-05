import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, Package, ArrowLeftRight } from 'lucide-react';
import InventoryItemCard from '@/components/inventory/InventoryItemCard';
import TradeOfferCard from '@/components/inventory/TradeOfferCard';
import NewTradeDialog from '@/components/inventory/NewTradeDialog';

export default function Inventory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tradeItem, setTradeItem] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const [inventory, f1, f2, openOffers] = await Promise.all([
        api.functions.invoke('getUserInventory', { user_id: user.id }),
        api.entities.Friendship.filter({ created_by_id: user.id }),
        api.entities.Friendship.filter({ friend_id: user.id }),
        api.entities.TradeOffer.filter({ status: 'pending' }),
      ]);
      setItems(inventory.data.items || []);
      // One entry per friend; stored names belong to the recipient, so names come from the profiles.
      const friendIds = [...new Set([...f1.map((f) => f.friend_id), ...f2.map((f) => f.created_by_id)])];
      const profiles = friendIds.length
        ? await api.entities.UserProfile.filter({ created_by_id: { $in: friendIds } })
        : [];
      const nameOf = new Map(profiles.map((p) => [p.created_by_id, p.username]));
      setFriends(friendIds.map((id) => ({ friend_id: id, username: nameOf.get(id) || 'Nutzer' })));
      setIncoming(openOffers.filter((o) => o.to_user_id === user.id));
      setOutgoing(openOffers.filter((o) => o.from_user_id === user.id));
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [user?.id]);

  // Which of my collectibles are currently tied up in a pending trade offer
  const tradeLabels = new Map();
  outgoing.forEach((o) => tradeLabels.set(o.offered_item_id, `Angeboten an ${o.to_username}`));
  incoming.forEach((o) => {
    if (!tradeLabels.has(o.requested_item_id)) {
      tradeLabels.set(o.requested_item_id, `Angefragt von ${o.from_username}`);
    }
  });

  const handleRespond = async (offer, action) => {
    setBusyId(offer.id);
    try {
      await api.functions.invoke('respondTradeOffer', { offer_id: offer.id, action });
      toast({
        title: action === 'accept' ? 'Tausch abgeschlossen!' : action === 'decline' ? 'Angebot abgelehnt' : 'Angebot zurückgezogen',
      });
      await loadData();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground -ml-2">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-foreground text-lg font-bold">Inventar</h1>
          {user && (
            <span className="ml-auto text-muted-foreground text-sm flex items-center gap-1.5">
              <Package size={16} /> {items.length}
            </span>
          )}
        </div>

        {!user && <p className="text-muted-foreground text-sm text-center py-8">Bitte anmelden, um dein Inventar zu sehen.</p>}

        {user && incoming.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-muted-foreground text-xs uppercase tracking-wide font-semibold">Trade-Angebote ({incoming.length})</h2>
            {incoming.map((offer) => (
              <TradeOfferCard
                key={offer.id}
                offer={offer}
                busy={busyId === offer.id}
                onRespond={handleRespond}
              />
            ))}
          </div>
        )}

        {user && outgoing.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-muted-foreground text-xs uppercase tracking-wide font-semibold">Gesendete Angebote</h2>
            {outgoing.map((offer) => (
              <TradeOfferCard
                key={offer.id}
                offer={offer}
                outgoing
                busy={busyId === offer.id}
                onRespond={handleRespond}
              />
            ))}
          </div>
        )}

        {user && (
          <div className="space-y-3">
            <h2 className="text-muted-foreground text-xs uppercase tracking-wide font-semibold">Meine Sammlung</h2>
            {items.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-muted-foreground text-sm mb-4">Noch keine Sammlerstücke.</p>
                <button
                  onClick={() => navigate('/shop')}
                  className="bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Zum Shop
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {items.map((item) => (
                  <InventoryItemCard
                    key={item.id}
                    item={item}
                    tradeLabel={tradeLabels.get(item.id)}
                    onTrade={setTradeItem}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {user && items.length > 0 && (
          <p className="text-muted-foreground/70 text-xs text-center flex items-center justify-center gap-1.5 pt-2">
            <ArrowLeftRight size={12} /> Tausche Sammlerstücke mit deinen Freunden.
          </p>
        )}
      </div>

      {tradeItem && (
        <NewTradeDialog
          myItem={tradeItem}
          friends={friends}
          onClose={() => setTradeItem(null)}
          onSent={() => { setTradeItem(null); loadData(); }}
        />
      )}
    </div>
  );
}