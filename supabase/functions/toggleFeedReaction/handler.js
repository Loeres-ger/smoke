import { createClientFromRequest } from '../_shared/sdk.js';
import { canViewPost } from '../_shared/feed.js';

const ALLOWED = ['fire', 'laugh', 'smoke', 'love', 'wow'];

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { post_id, reaction } = body;
    if (!post_id || !ALLOWED.includes(reaction)) {
      return Response.json({ error: 'Ungültige Reaktion.' }, { status: 400 });
    }

    const posts = await api.asServiceRole.entities.FeedPost.filter({ id: post_id });
    const post = posts[0];
    if (!post) return Response.json({ error: 'Beitrag nicht gefunden.' }, { status: 404 });
    if (!(await canViewPost(api, user.id, post))) {
      return Response.json({ error: 'Kein Zugriff auf diesen Beitrag.' }, { status: 403 });
    }

    const existing = await api.asServiceRole.entities.FeedReaction.filter({
      post_id,
      user_id: user.id,
    });

    if (existing.length > 0) {
      if (existing[0].reaction === reaction) {
        await api.asServiceRole.entities.FeedReaction.delete(existing[0].id);
      } else {
        await api.asServiceRole.entities.FeedReaction.update(existing[0].id, { reaction });
      }
    } else {
      await api.asServiceRole.entities.FeedReaction.create({
        user_id: user.id,
        post_id,
        reaction,
      });
    }

    const all = await api.asServiceRole.entities.FeedReaction.filter({ post_id });
    const counts = new Map();
    all.forEach((r) => {
      const entry = counts.get(r.reaction) || { type: r.reaction, count: 0, mine: false };
      entry.count += 1;
      if (r.user_id === user.id) entry.mine = true;
      counts.set(r.reaction, entry);
    });

    return Response.json({ reactions: [...counts.values()] });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}