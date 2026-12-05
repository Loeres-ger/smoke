import React from 'react';
import RankBadge from './RankBadge';
import ProgressBar from './ProgressBar';
import StubIcon from '@/components/shop/StubIcon';
import { formatNumber } from '@/lib/gamification';

export default function ProfileHeader({ profile, rank, nextRank, progress }) {
  const title = profile.selectedTitle;
  const stats = [
    { label: 'Punkte', value: formatNumber(profile.points) },
    { label: 'Kippenstummel', value: formatNumber(profile.coins), icon: <StubIcon className="h-4 w-4" /> },
    { label: 'Automaten', value: profile.machines_count || 0 },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-card">
      {/* Warm ember glow behind the avatar */}
      <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />

      <div className="relative flex items-center gap-4 p-5">
        <div className="relative shrink-0">
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-primary to-amber-600 text-3xl font-bold text-primary-foreground shadow-lg shadow-primary/30">
            {profile.username?.[0]?.toUpperCase() || '?'}
          </div>
          {rank?.icon && (
            <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-background text-base">
              {rank.icon}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold leading-tight text-foreground">{profile.username}</h2>
          {title ? (
            <p className="mt-0.5 truncate text-sm font-medium text-primary">{title.icon} {title.name}</p>
          ) : (
            <p className="mt-0.5 text-sm text-muted-foreground">Noch kein Titel getragen</p>
          )}
          {rank && <div className="mt-2"><RankBadge rank={rank} size="sm" /></div>}
        </div>
      </div>

      <div className="relative px-5 pb-4">
        <ProgressBar percent={progress} />
        <p className="mt-2 text-xs text-muted-foreground">
          {nextRank
            ? <>Noch <b className="text-foreground">{formatNumber(nextRank.min_points - (profile.points || 0))} Punkte</b> bis {nextRank.icon} {nextRank.name}</>
            : 'Höchster Rang erreicht. Respekt.'}
        </p>
      </div>

      <div className="relative grid grid-cols-3 border-t border-border">
        {stats.map((s, i) => (
          <div key={s.label} className={`px-2 py-3.5 text-center ${i > 0 ? 'border-l border-border' : ''}`}>
            <p className="flex items-center justify-center gap-1 text-xl font-bold tabular-nums text-foreground">{s.icon}{s.value}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
