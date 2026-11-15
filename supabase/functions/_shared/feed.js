// Shared helpers for the friends-only feed.
import { areFriends } from './trading.js';

// All confirmed friends of a user, regardless of who sent the request.
export async function getFriendIds(api, userId) {
  const [outgoing, incoming] = await Promise.all([
    api.asServiceRole.entities.Friendship.filter({ created_by_id: userId }),
    api.asServiceRole.entities.Friendship.filter({ friend_id: userId }),
  ]);
  const ids = new Set();
  outgoing.forEach((f) => f.friend_id && ids.add(f.friend_id));
  incoming.forEach((f) => f.created_by_id && ids.add(f.created_by_id));
  ids.delete(userId);
  return [...ids];
}

// A post is visible to its author and to that author's friends.
export async function canViewPost(api, userId, post) {
  if (!post || !userId) return false;
  if (post.created_by_id === userId) return true;
  return areFriends(api, userId, post.created_by_id);
}

// Map of user id -> public username for display.
export async function getUsernames(api, userIds) {
  const unique = [...new Set((userIds || []).filter(Boolean))];
  const map = new Map();
  if (unique.length === 0) return map;
  const profiles = await api.asServiceRole.entities.UserProfile.filter({
    created_by_id: { $in: unique },
  });
  profiles.forEach((profile) => {
    if (profile.username) map.set(profile.created_by_id, profile.username);
  });
  return map;
}

export function displayName(usernames, userId, fallback) {
  return usernames.get(userId) || fallback || 'Nutzer';
}