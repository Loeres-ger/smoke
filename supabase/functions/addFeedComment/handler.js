import { createClientFromRequest } from '../_shared/sdk.js';
import { canViewPost, getUsernames, displayName } from '../_shared/feed.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { post_id } = body;
    const text = (body.text || '').trim();
    if (!post_id || !text) {
      return Response.json({ error: 'Kommentar ist leer.' }, { status: 400 });
    }

    const posts = await api.asServiceRole.entities.FeedPost.filter({ id: post_id });
    const post = posts[0];
    if (!post) return Response.json({ error: 'Beitrag nicht gefunden.' }, { status: 404 });
    if (!(await canViewPost(api, user.id, post))) {
      return Response.json({ error: 'Kein Zugriff auf diesen Beitrag.' }, { status: 403 });
    }

    const usernames = await getUsernames(api, [user.id]);
    const authorName = displayName(usernames, user.id, user.full_name);

    const comment = await api.asServiceRole.entities.FeedComment.create({
      post_id,
      post_author_id: post.created_by_id,
      author_id: user.id,
      text: text.slice(0, 300),
      author_name: authorName,
    });

    return Response.json({
      comment: {
        id: comment.id,
        text: comment.text,
        author_id: user.id,
        author_name: authorName,
        created_date: comment.created_date,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}