import React from 'react';

export default function RankBadge({ rank, size = 'md' }) {
  if (!rank) return null;
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-2.5 py-1', lg: 'text-base px-3 py-1.5' };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#FF8A00]/15 text-[#FF8A00] font-medium ${sizes[size]}`}>
      {rank.icon && <span>{rank.icon}</span>}
      {rank.name}
    </span>
  );
}