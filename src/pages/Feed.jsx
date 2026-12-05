import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { ArrowLeft, Plus, Loader2, Users } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import PostCard from '@/components/feed/PostCard';
import CreatePostSheet from '@/components/feed/CreatePostSheet';
import { api } from '@/api/client';

export default function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);

  const loadFeed = useCallback(async () => {
    if (!user) {
      setPosts([]);
      setLoading(false);
      return;
    }
    try {
      const res = await api.functions.invoke('getFriendFeed', {});
      setPosts(res.data.posts || []);
    } catch (error) {
      toast({ title: 'Feed konnte nicht geladen werden', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const patchPost = (postId, updater) =>
    setPosts((prev) => prev.map((post) => (post.id === postId ? updater(post) : post)));

  const handleReact = async (postId, reaction) => {
    try {
      const res = await api.functions.invoke('toggleFeedReaction', {
        post_id: postId,
        reaction,
      });
      patchPost(postId, (post) => ({ ...post, reactions: res.data.reactions || [] }));
    } catch (error) {
      toast({ title: 'Reaktion fehlgeschlagen', variant: 'destructive' });
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const res = await api.functions.invoke('addFeedComment', { post_id: postId, text });
      patchPost(postId, (post) => ({
        ...post,
        comments: [...(post.comments || []), res.data.comment],
      }));
    } catch (error) {
      toast({
        title: error.response?.data?.error || 'Kommentar fehlgeschlagen',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Diesen Beitrag löschen?')) return;
    try {
      await api.functions.invoke('deleteFeedPost', { post_id: postId });
      setPosts((prev) => prev.filter((post) => post.id !== postId));
    } catch (error) {
      toast({ title: 'Löschen fehlgeschlagen', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-24">
      <div className="max-w-lg mx-auto px-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            aria-label="Zurück"
            className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground -ml-2"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-lg font-bold text-foreground">Feed</h1>
          <button
            onClick={() => setComposerOpen(true)}
            aria-label="Neuer Beitrag"
            className="ml-auto w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity"
          >
            <Plus size={20} />
          </button>
        </div>

        {!user ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground mb-4">Bitte anmelden, um den Feed zu sehen.</p>
            <button
              onClick={() => navigate('/login')}
              className="h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-medium"
            >
              Anmelden
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={22} className="text-primary animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Users size={22} className="text-primary" />
            </div>
            <p className="text-sm text-foreground font-medium mb-1">Noch nichts von deinen Freunden</p>
            <p className="text-xs text-muted-foreground mb-5">
              Teile den ersten Moment – deine Freunde sehen ihn hier.
            </p>
            <button
              onClick={() => setComposerOpen(true)}
              className="h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-medium"
            >
              Beitrag erstellen
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isMine={post.author_id === user.id}
                onReact={handleReact}
                onComment={handleComment}
                onDelete={() => handleDelete(post.id)}
              />
            ))}
          </div>
        )}
      </div>

      {composerOpen && (
        <CreatePostSheet
          onClose={() => setComposerOpen(false)}
          onPosted={async () => {
            setComposerOpen(false);
            await loadFeed();
          }}
        />
      )}
    </div>
  );
}