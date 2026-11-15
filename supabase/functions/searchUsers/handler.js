import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { query } = body;
    if (!query || query.trim().length < 2) return Response.json({ users: [] });

    const profiles = await api.asServiceRole.entities.UserProfile.list();
    const lowerQuery = query.trim().toLowerCase();
    const matches = profiles
      .filter((p) => p.username && p.username.toLowerCase().includes(lowerQuery) && p.created_by_id !== user.id)
      .slice(0, 20)
      .map((p) => ({ user_id: p.created_by_id, username: p.username }));

    return Response.json({ users: matches });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}