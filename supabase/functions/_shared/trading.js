// Shared helpers for player-to-player trading.

// A friendship exists when either side stored the other as a friend.
export async function areFriends(api, userIdA, userIdB) {
  if (!userIdA || !userIdB || userIdA === userIdB) return false;
  const [mine, theirs] = await Promise.all([
    api.asServiceRole.entities.Friendship.filter({ created_by_id: userIdA, friend_id: userIdB }),
    api.asServiceRole.entities.Friendship.filter({ created_by_id: userIdB, friend_id: userIdA }),
  ]);
  return mine.length > 0 || theirs.length > 0;
}