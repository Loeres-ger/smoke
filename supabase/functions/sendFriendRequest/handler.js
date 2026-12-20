import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { to_user_id } = body;
    if (!to_user_id) return Response.json({ error: 'Ziel-Benutzer erforderlich.' }, { status: 400 });
    if (to_user_id === user.id) return Response.json({ error: 'Du kannst dich nicht selbst hinzufügen.' }, { status: 400 });

    // Check if already friends (either direction)
    const f1 = await api.asServiceRole.entities.Friendship.filter({ created_by_id: user.id, friend_id: to_user_id });
    const f2 = await api.asServiceRole.entities.Friendship.filter({ created_by_id: to_user_id, friend_id: user.id });
    if (f1.length > 0 || f2.length > 0) {
      return Response.json({ error: 'Bereits befreundet.' }, { status: 409 });
    }

    // Check for existing pending request
    const existing = await api.asServiceRole.entities.FriendshipRequest.filter({
      created_by_id: user.id,
      to_id: to_user_id,
      status: 'pending',
    });
    if (existing.length > 0) {
      return Response.json({ error: 'Anfrage bereits gesendet.' }, { status: 409 });
    }

    // Get target username
    const targetProfiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: to_user_id });
    const to_username = targetProfiles[0]?.username || '';

    await api.asServiceRole.entities.FriendshipRequest.create({
      created_by_id: user.id,
      to_id: to_user_id,
      to_username,
      status: 'pending',
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}