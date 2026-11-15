import React from 'react';
import { Trash2 } from 'lucide-react';
import { timeAgo } from '@/lib/feedTime';

export default function PostHeader({ post, isMine, onDelete }) {
  return (
    <div className="flex items-center gap-3 px-4 pt-4">
      <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0">
        {post.author_name?.[0]?.toUpperCase() || '?'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground truncate">{post.author_name}</p>
        <p className="text-[11px] text-muted-foreground">{timeAgo(post.created_date)}</p>
      </div>
      {isMine && (
        <button
          onClick={onDelete}
          aria-label="Beitrag löschen"
          className="w-11 h-11 -mr-2 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}