import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { post_id } = body;
    if (!post_id) return Response.json({ error: 'Ungültige Anfrage.' }, { status: 400 });

    const posts = await api.asServiceRole.entities.FeedPost.filter({ id: post_id });
    const post = posts[0];
    if (!post) return Response.json({ error: 'Beitrag nicht gefunden.' }, { status: 404 });
    if (post.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    await Promise.all([
      api.asServiceRole.entities.FeedComment.deleteMany({ post_id }),
      api.asServiceRole.entities.FeedReaction.deleteMany({ post_id }),
    ]);
    await api.asServiceRole.entities.FeedPost.delete(post_id);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}