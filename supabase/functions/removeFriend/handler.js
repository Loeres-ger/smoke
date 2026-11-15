import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { friend_user_id } = body;
    if (!friend_user_id) return Response.json({ error: 'Freund-ID erforderlich.' }, { status: 400 });

    // Delete both directions
    const f1 = await api.asServiceRole.entities.Friendship.filter({ created_by_id: user.id, friend_id: friend_user_id });
    for (const f of f1) await api.entities.Friendship.delete(f.id);

    const f2 = await api.asServiceRole.entities.Friendship.filter({ created_by_id: friend_user_id, friend_id: user.id });
    for (const f of f2) await api.asServiceRole.entities.Friendship.delete(f.id);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}