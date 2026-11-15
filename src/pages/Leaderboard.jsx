import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Globe, MapPin } from 'lucide-react';
import { formatNumber } from '@/lib/gamification';

export default function Leaderboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scope, setScope] = useState('global');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      let city, region;
      if (scope === 'local' && user) {
        const profileRes = await api.functions.invoke('getUserProfile', {});
        city = profileRes.data.profile.city;
        region = profileRes.data.profile.region;
      }
      const res = await api.functions.invoke('getLeaderboard', {
        scope,
        city: scope === 'local' ? city : undefined,
        region: scope === 'local' && !city ? region : undefined,
      });
      setData(res.data);
    } catch (err) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [scope]);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="min-h-screen bg-[#0E1013] pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-lg font-bold">Ranking</h1>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setScope('global')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              scope === 'global' ? 'bg-[#FF8A00] text-white' : 'bg-[#1F2228] text-white/60'
            }`}
          >
            <Globe size={16} /> Global
          </button>
          <button
            onClick={() => setScope('local')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              scope === 'local' ? 'bg-[#FF8A00] text-white' : 'bg-[#1F2228] text-white/60'
            }`}
          >
            <MapPin size={16} /> Lokal
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-white/10 border-t-[#FF8A00] rounded-full animate-spin" />
          </div>
        ) : data?.leaderboard?.length > 0 ? (
          <div className="space-y-2">
            {data.leaderboard.map((p, i) => (
              <button
                key={p.id}
                onClick={() => navigate(`/u/${p.created_by_id}`)}
                className="w-full bg-[#1F2228] rounded-xl p-3 flex items-center gap-3 hover:bg-[#2A2D33] transition-colors"
              >
                <div className="w-8 text-center text-lg font-bold text-white/60 shrink-0">
                  {i < 3 ? medals[i] : i + 1}
                </div>
                <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold shrink-0">
                  {p.username?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-white text-sm font-medium truncate">{p.username}</p>
                  <p className="text-white/40 text-xs">{formatNumber(p.points)} Punkte</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-white/40 text-sm text-center py-8">Keine Daten verfügbar.</p>
        )}

        {data?.myRank && (
          <div className="sticky bottom-20 bg-[#FF8A00]/10 border border-[#FF8A00]/30 rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 text-center text-lg font-bold text-[#FF8A00]">{data.myRank.rank}</div>
            <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00] font-bold">
              {data.myRank.profile.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{data.myRank.profile.username}</p>
              <p className="text-white/40 text-xs">{formatNumber(data.myRank.profile.points)} Punkte</p>
            </div>
            <Trophy size={18} className="text-[#FF8A00]" />
          </div>
        )}
      </div>
    </div>
  );
}