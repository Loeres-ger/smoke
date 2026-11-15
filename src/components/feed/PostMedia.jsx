import React from 'react';
import { Image } from '@/components/ui/image';

export default function PostMedia({ post }) {
  if (!post.media_url) return null;
  return (
    <div className="mt-3 bg-muted border-y border-border">
      {post.media_type === 'video' ? (
        <video
          src={post.media_url}
          controls
          playsInline
          className="w-full max-h-[70vh] bg-black"
        />
      ) : (
        <Image
          src={post.media_url}
          alt={post.text ? post.text.slice(0, 60) : 'Beitragsbild'}
          fittingType="fill"
          className="w-full max-h-[70vh] object-cover"
        />
      )}
    </div>
  );
}