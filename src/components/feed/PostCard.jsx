import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import PostHeader from './PostHeader';
import PostMedia from './PostMedia';
import ReactionBar from './ReactionBar';
import CommentSection from './CommentSection';

export default function PostCard({ post, isMine, onReact, onComment, onDelete }) {
  const [commentsOpen, setCommentsOpen] = useState(false);

  return (
    <article className="bg-card border border-border rounded-xl overflow-hidden">
      <PostHeader post={post} isMine={isMine} onDelete={onDelete} />

      {post.text && (
        <p className="px-4 pt-3 text-sm text-foreground/90 whitespace-pre-wrap break-words">{post.text}</p>
      )}

      <PostMedia post={post} />

      {post.location_label && (
        <div className="px-4 pt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin size={12} className="text-primary shrink-0" />
          <span className="truncate">{post.location_label}</span>
        </div>
      )}

      <ReactionBar
        reactions={post.reactions}
        commentCount={post.comments?.length || 0}
        onReact={(type) => onReact(post.id, type)}
        onToggleComments={() => setCommentsOpen((open) => !open)}
      />

      {commentsOpen && (
        <CommentSection
          comments={post.comments}
          onSend={(text) => onComment(post.id, text)}
        />
      )}
    </article>
  );
}