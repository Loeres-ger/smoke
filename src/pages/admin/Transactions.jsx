import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { Award, Coins } from 'lucide-react';

const formatDate = (date) => new Date(date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function AdminTransactions() {
  const [type, setType] = useState('points');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (type === 'points') {
        const data = await api.entities.PointsTransaction.list('-created_date', 50);
        setTransactions(data);
      } else {
        const data = await api.entities.CurrencyTransaction.list('-created_date', 50);
        setTransactions(data);
      }
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [type]);

  return (
    <div className="p-6">
      <h1 className="text-white text-xl font-bold mb-6">Transaktionen</h1>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setType('points')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${type === 'points' ? 'bg-[#FF8A00] text-white' : 'bg-[#14171B] text-white/60'}`}>
          <Award size={16} /> Punkte
        </button>
        <button onClick={() => setType('currency')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${type === 'currency' ? 'bg-[#FF8A00] text-white' : 'bg-[#14171B] text-white/60'}`}>
          <Coins size={16} /> Kippenstummel
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
        </div>
      ) : transactions.length === 0 ? (
        <p className="text-white/40 text-sm text-center py-8">Keine Transaktionen.</p>
      ) : (
        <div className="bg-[#14171B] rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/40 text-xs uppercase">
                <th className="text-left p-3">Benutzer</th>
                <th className="text-left p-3">Aktion</th>
                <th className="text-right p-3">{type === 'points' ? 'Punkte' : 'Münzen'}</th>
                <th className="text-left p-3">Grund</th>
                <th className="text-right p-3">Datum</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-white/5 last:border-0">
                  <td className="p-3 text-white/80 truncate max-w-[120px]">{tx.created_by || tx.created_by_id?.slice(-8)}</td>
                  <td className="p-3 text-white/60">{tx.action}</td>
                  <td className={`p-3 text-right font-medium ${(type === 'points' ? tx.points : tx.amount) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {(type === 'points' ? tx.points : tx.amount) > 0 ? '+' : ''}{type === 'points' ? tx.points : tx.amount}
                  </td>
                  <td className="p-3 text-white/40 truncate max-w-[150px]">{tx.reason || '-'}</td>
                  <td className="p-3 text-white/40 text-right whitespace-nowrap">{formatDate(tx.created_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}