import React from 'react';
import { MessageCircle } from 'lucide-react';
import { FEED_REACTIONS } from '@/lib/feedReactions';

export default function ReactionBar({ reactions = [], commentCount = 0, onReact, onToggleComments }) {
  const byType = new Map(reactions.map((r) => [r.type, r]));

  return (
    <div className="flex items-center gap-0.5 px-2 pt-2">
      {FEED_REACTIONS.map((reaction) => {
        const entry = byType.get(reaction.type);
        const active = Boolean(entry?.mine);
        return (
          <button
            key={reaction.type}
            onClick={() => onReact(reaction.type)}
            aria-label={reaction.label}
            className={`h-11 min-w-[44px] px-2 rounded-lg flex items-center justify-center gap-1 transition-colors ${
              active ? 'bg-primary/15' : 'hover:bg-muted'
            }`}
          >
            <span className={`text-base leading-none ${active ? '' : 'opacity-60'}`}>{reaction.emoji}</span>
            {entry?.count > 0 && (
              <span className={`text-xs font-medium ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                {entry.count}
              </span>
            )}
          </button>
        );
      })}
      <button
        onClick={onToggleComments}
        aria-label="Kommentare"
        className="ml-auto h-11 min-w-[44px] px-3 rounded-lg flex items-center gap-1.5 text-muted-foreground hover:bg-muted transition-colors"
      >
        <MessageCircle size={16} />
        <span className="text-xs font-medium">{commentCount}</span>
      </button>
    </div>
  );
}