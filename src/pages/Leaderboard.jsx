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
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-foreground text-lg font-bold">Ranking</h1>
        </div>

        <div className="flex rounded-full bg-muted p-1">
          {[
            { id: 'global', label: 'Global', icon: Globe },
            { id: 'local', label: 'Lokal', icon: MapPin },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setScope(id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition-all ${
                scope === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
          </div>
        ) : data?.leaderboard?.length > 0 ? (
          <>
            <Podium top={data.leaderboard.slice(0, 3)} onOpen={(p) => navigate(`/u/${p.created_by_id}`)} />
            <div className="space-y-2">
              {data.leaderboard.slice(3).map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/u/${p.created_by_id}`)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:bg-secondary"
                >
                  <div className="w-8 shrink-0 text-center text-sm font-bold tabular-nums text-muted-foreground">{i + 4}</div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-bold text-primary">
                    {p.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-medium text-foreground">{p.username}</p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums text-foreground">{formatNumber(p.points)}</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-dashed border-border px-6 py-12 text-center">
            <Trophy size={28} className="mx-auto text-muted-foreground" />
            <p className="mt-3 font-medium text-foreground">Das Treppchen ist noch leer</p>
            <p className="mt-1 text-sm text-muted-foreground">Melde den ersten Automaten auf der Karte und hol dir Platz 1.</p>
          </div>
        )}

        {data?.myRank && (
          <div className="sticky bottom-[calc(env(safe-area-inset-bottom)_+_6rem)] backdrop-blur bg-primary/10 border border-primary/30 rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 text-center text-lg font-bold text-primary">{data.myRank.rank}</div>
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {data.myRank.profile.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-foreground text-sm font-medium truncate">{data.myRank.profile.username}</p>
              <p className="text-muted-foreground text-xs">{formatNumber(data.myRank.profile.points)} Punkte</p>
            </div>
            <Trophy size={18} className="text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
// Places 2, 1, 3 side by side; the winner stands highest.
function Podium({ top, onOpen }) {
  const order = [top[1], top[0], top[2]];
  const heights = ['h-20', 'h-28', 'h-16'];
  const medals = ['🥈', '🥇', '🥉'];
  return (
    <div className="grid grid-cols-3 items-end gap-2 pt-4">
      {order.map((p, i) => p ? (
        <button key={p.id} onClick={() => onOpen(p)} className="group flex min-w-0 flex-col items-center">
          <div className={`relative mb-2 flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-amber-600 font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform group-hover:-translate-y-0.5 ${i === 1 ? 'h-16 w-16 text-2xl' : 'h-12 w-12 text-lg'}`}>
            {p.username?.[0]?.toUpperCase()}
            <span className="absolute -bottom-1 -right-1 text-xl">{medals[i]}</span>
          </div>
          <p className="w-full truncate text-center text-sm font-semibold text-foreground">{p.username}</p>
          <p className="text-xs tabular-nums text-muted-foreground">{formatNumber(p.points)} P.</p>
          <div className={`mt-2 w-full rounded-t-2xl border border-b-0 border-border bg-card ${heights[i]}`} />
        </button>
      ) : <div key={i} />)}
    </div>
  );
}
