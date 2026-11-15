import { createClientFromRequest } from '../_shared/sdk.js';
import { getFriendIds, getUsernames, displayName } from '../_shared/feed.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const friendIds = await getFriendIds(api, user.id);
    const authorIds = [user.id, ...friendIds];

    const allPosts = await api.asServiceRole.entities.FeedPost.filter({
      created_by_id: { $in: authorIds },
    });

    const posts = allPosts
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 50);

    if (posts.length === 0) return Response.json({ posts: [] });

    const postIds = posts.map((p) => p.id);
    const [comments, reactions] = await Promise.all([
      api.asServiceRole.entities.FeedComment.filter({ post_id: { $in: postIds } }),
      api.asServiceRole.entities.FeedReaction.filter({ post_id: { $in: postIds } }),
    ]);

    const userIds = [
      ...posts.map((p) => p.created_by_id),
      ...comments.map((c) => c.author_id),
    ];
    const usernames = await getUsernames(api, userIds);

    const commentsByPost = new Map();
    comments
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
      .forEach((c) => {
        const list = commentsByPost.get(c.post_id) || [];
        list.push({
          id: c.id,
          text: c.text,
          author_id: c.author_id,
          author_name: c.author_name || displayName(usernames, c.author_id),
          created_date: c.created_date,
        });
        commentsByPost.set(c.post_id, list);
      });

    const signedUrls = await Promise.all(
      posts.map(async (post) => {
        if (!post.media_file_uri) return '';
        try {
          const result = await api.asServiceRole.integrations.Core.CreateFileSignedUrl({
            file_uri: post.media_file_uri,
            expires_in: 3600,
          });
          return result.signed_url || '';
        } catch (error) {
          return '';
        }
      }),
    );

    const result = posts.map((post, index) => {
      const postReactions = reactions.filter((r) => r.post_id === post.id);
      const counts = new Map();
      postReactions.forEach((r) => {
        const entry = counts.get(r.reaction) || { type: r.reaction, count: 0, mine: false };
        entry.count += 1;
        if (r.user_id === user.id) entry.mine = true;
        counts.set(r.reaction, entry);
      });

      return {
        id: post.id,
        created_date: post.created_date,
        author_id: post.created_by_id,
        author_name: displayName(usernames, post.created_by_id),
        text: post.text || '',
        media_type: post.media_type || '',
        media_url: signedUrls[index],
        location_label: post.location_label || '',
        latitude: post.latitude ?? null,
        longitude: post.longitude ?? null,
        reactions: [...counts.values()],
        comments: commentsByPost.get(post.id) || [],
      };
    });

    return Response.json({ posts: result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}