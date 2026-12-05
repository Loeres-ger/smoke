import { createClientFromRequest, service } from '../_shared/sdk.js';

const PRIVATE_BUCKET = 'private-files';

// Deletes the account and everything personal attached to it: profile, titles,
// posts with their photos, comments, reactions, friendships, trades and point
// history. Reported vending machines and shop reports stay as community data;
// once the account is gone they can no longer be traced back to a person.
export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const id = user.id;
    const e = api.asServiceRole.entities;

    const posts = await e.FeedPost.filter({ created_by_id: id });
    const postIds = posts.map((p) => p.id);
    if (postIds.length > 0) {
      await e.FeedComment.deleteMany({ post_id: { $in: postIds } });
      await e.FeedReaction.deleteMany({ post_id: { $in: postIds } });
    }

    await Promise.all([
      e.FeedPost.deleteMany({ created_by_id: id }),
      e.FeedComment.deleteMany({ author_id: id }),
      e.FeedReaction.deleteMany({ user_id: id }),
      e.Friendship.deleteMany({ created_by_id: id }),
      e.Friendship.deleteMany({ friend_id: id }),
      e.FriendshipRequest.deleteMany({ created_by_id: id }),
      e.FriendshipRequest.deleteMany({ to_id: id }),
      e.TradeOffer.deleteMany({ from_user_id: id }),
      e.TradeOffer.deleteMany({ to_user_id: id }),
      e.UserItem.deleteMany({ owner_id: id }),
      e.PointsTransaction.deleteMany({ created_by_id: id }),
      e.CurrencyTransaction.deleteMany({ created_by_id: id }),
      e.UserProfile.deleteMany({ created_by_id: id }),
    ]);

    // Feed photos live in the user's private folder.
    const { data: files } = await service.storage.from(PRIVATE_BUCKET).list(id, { limit: 1000 });
    if (files?.length) {
      await service.storage.from(PRIVATE_BUCKET).remove(files.map((f) => `${id}/${f.name}`));
    }

    await e.User.delete(id);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
