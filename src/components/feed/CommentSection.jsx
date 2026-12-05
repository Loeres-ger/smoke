import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { timeAgo } from '@/lib/feedTime';

export default function CommentSection({ comments = [], onSend }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    try {
      await onSend(value);
      setText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border-t border-border px-4 py-3 space-y-3">
      {comments.length === 0 ? (
        <p className="text-xs text-muted-foreground">Noch keine Kommentare.</p>
      ) : (
        comments.map((comment) => (
          <div key={comment.id} className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold text-muted-foreground shrink-0">
              {comment.author_name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-foreground">{comment.author_name}</span>
                <span className="text-[10px] text-muted-foreground">{timeAgo(comment.created_date)}</span>
              </div>
              <p className="text-sm text-foreground/85 break-words whitespace-pre-wrap">{comment.text}</p>
            </div>
          </div>
        ))
      )}

      <form onSubmit={submit} className="flex items-center gap-2 pt-1">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Kommentieren..."
          maxLength={300}
          className="flex-1 h-11 px-3 rounded-lg bg-muted text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          aria-label="Kommentar senden"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 transition-opacity"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}