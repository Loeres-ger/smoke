import React, { useState } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { X, Loader2, ArrowLeft, ArrowLeftRight, Send } from 'lucide-react';

export default function NewTradeDialog({ myItem, friends, onClose, onSent }) {
  const [friend, setFriend] = useState(null);
  const [theirItems, setTheirItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [sending, setSending] = useState(false);

  const pickFriend = async (f) => {
    setFriend(f);
    setSelected(null);
    setTheirItems([]);
    setLoading(true);
    try {
      const res = await api.functions.invoke('getUserInventory', { user_id: f.friend_id });
      setTheirItems(res.data.items || []);
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
      setFriend(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    setSending(true);
    try {
      await api.functions.invoke('sendTradeOffer', {
        to_user_id: friend.friend_id,
        offered_item_id: myItem.id,
        requested_item_id: selected.id,
      });
      toast({ title: 'Angebot gesendet', description: `An ${friend.username}` });
      onSent();
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Fehler', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-background flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border pt-[calc(env(safe-area-inset-top)_+_1rem)]">
        <div className="flex items-center gap-2">
          {friend && (
            <button onClick={() => { setFriend(null); setSelected(null); }} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground -ml-3">
              <ArrowLeft size={20} />
            </button>
          )}
          <h2 className="text-foreground text-lg font-semibold">Traden</h2>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none max-w-lg mx-auto w-full">
        <div className="bg-card rounded-2xl border border-border p-3 flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center text-2xl shrink-0">
            {myItem.icon || '🚬'}
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground/70 text-[10px]">Du gibst</p>
            <p className="text-foreground text-sm font-medium truncate">{myItem.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground/70">
          <div className="flex-1 h-px bg-muted" />
          <ArrowLeftRight size={14} />
          <div className="flex-1 h-px bg-muted" />
        </div>

        {!friend ? (
          <>
            <p className="text-muted-foreground text-xs uppercase tracking-wide font-semibold">Freund wählen</p>
            {friends.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">Du hast noch keine Freunde. Füge zuerst jemanden hinzu.</p>
            ) : (
              <div className="space-y-2">
                {friends.map((f) => (
                  <button
                    key={f.friend_id}
                    onClick={() => pickFriend(f)}
                    className="w-full bg-card rounded-2xl border border-border p-3 flex items-center gap-3 hover:bg-secondary transition-colors text-left min-h-[56px]"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                      {f.username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-foreground text-sm font-medium truncate">{f.username}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="text-primary animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-muted-foreground text-xs uppercase tracking-wide font-semibold">
              Sammlerstücke von {friend.username}
            </p>
            {theirItems.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">Keine Sammlerstücke zum Tauschen.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {theirItems.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => setSelected(it)}
                    className={`rounded-xl p-3 flex flex-col items-center gap-2 transition-colors border ${
                      selected?.id === it.id
                        ? 'bg-primary/15 border-primary'
                        : 'bg-card border-transparent hover:bg-secondary'
                    }`}
                  >
                    <span className="text-3xl">{it.icon || '🚬'}</span>
                    <span className="text-foreground text-xs font-medium text-center leading-tight">{it.name}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {friend && !loading && (
        <div className="px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)_+_1rem)] border-t border-border max-w-lg mx-auto w-full">
          <button
            onClick={handleSend}
            disabled={!selected || sending}
            className="w-full bg-primary text-primary-foreground py-3.5 rounded-full font-medium flex items-center justify-center gap-2 disabled:opacity-40 hover:bg-primary/90 transition-colors min-h-[44px]"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={16} />}
            {selected ? `Tausch anbieten: ${selected.name}` : 'Sammlerstück auswählen'}
          </button>
        </div>
      )}
    </div>
  );
}