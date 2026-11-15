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
    <div className="fixed inset-0 z-[2000] bg-[#0E1013] flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-white/10 pt-[calc(env(safe-area-inset-top)_+_1rem)]">
        <div className="flex items-center gap-2">
          {friend && (
            <button onClick={() => { setFriend(null); setSelected(null); }} className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white -ml-3">
              <ArrowLeft size={20} />
            </button>
          )}
          <h2 className="text-white text-lg font-semibold">Traden</h2>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white w-11 h-11 flex items-center justify-center -mr-2">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none max-w-lg mx-auto w-full">
        <div className="bg-[#1F2228] rounded-xl p-3 flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-[#0E1013] flex items-center justify-center text-2xl shrink-0">
            {myItem.icon || '🚬'}
          </div>
          <div className="min-w-0">
            <p className="text-white/30 text-[10px]">Du gibst</p>
            <p className="text-white text-sm font-medium truncate">{myItem.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-white/30">
          <div className="flex-1 h-px bg-white/10" />
          <ArrowLeftRight size={14} />
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {!friend ? (
          <>
            <p className="text-white/40 text-xs uppercase tracking-wide font-semibold">Freund wählen</p>
            {friends.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-8">Du hast noch keine Freunde. Füge zuerst jemanden hinzu.</p>
            ) : (
              <div className="space-y-2">
                {friends.map((f) => (
                  <button
                    key={f.friend_id}
                    onClick={() => pickFriend(f)}
                    className="w-full bg-[#1F2228] rounded-xl p-3 flex items-center gap-3 hover:bg-[#2A2D33] transition-colors text-left min-h-[56px]"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                      {f.username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-white text-sm font-medium truncate">{f.username}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="text-[#FF8A00] animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-white/40 text-xs uppercase tracking-wide font-semibold">
              Sammlerstücke von {friend.username}
            </p>
            {theirItems.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-8">Keine Sammlerstücke zum Tauschen.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {theirItems.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => setSelected(it)}
                    className={`rounded-xl p-3 flex flex-col items-center gap-2 transition-colors border ${
                      selected?.id === it.id
                        ? 'bg-[#FF8A00]/15 border-[#FF8A00]'
                        : 'bg-[#1F2228] border-transparent hover:bg-[#2A2D33]'
                    }`}
                  >
                    <span className="text-3xl">{it.icon || '🚬'}</span>
                    <span className="text-white text-xs font-medium text-center leading-tight">{it.name}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {friend && !loading && (
        <div className="px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)_+_1rem)] border-t border-white/10 max-w-lg mx-auto w-full">
          <button
            onClick={handleSend}
            disabled={!selected || sending}
            className="w-full bg-[#FF8A00] text-white py-3.5 rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-40 hover:bg-[#FF9D1A] transition-colors min-h-[44px]"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={16} />}
            {selected ? `Tausch anbieten: ${selected.name}` : 'Sammlerstück auswählen'}
          </button>
        </div>
      )}
    </div>
  );
}