import React from 'react';
import RankBadge from './RankBadge';
import { formatNumber } from '@/lib/gamification';

export default function ProfileHeader({ profile, rank }) {
  return (
    <div className="bg-[#1F2228] rounded-xl p-5">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-2xl font-bold text-[#FF8A00] shrink-0">
          {profile.username?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="min-w-0">
          <h2 className="text-white text-xl font-bold truncate">{profile.username}</h2>
          {rank && <div className="mt-1"><RankBadge rank={rank} /></div>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-[#FF8A00] text-xl font-bold">{formatNumber(profile.points)}</p>
          <p className="text-white/40 text-xs">Punkte</p>
        </div>
        <div className="text-center">
          <p className="text-[#FF8A00] text-xl font-bold">{formatNumber(profile.coins)}</p>
          <p className="text-white/40 text-xs">Kippenstummel</p>
        </div>
        <div className="text-center">
          <p className="text-[#FF8A00] text-xl font-bold">{profile.machines_count || 0}</p>
          <p className="text-white/40 text-xs">Automaten</p>
        </div>
      </div>
    </div>
  );
}