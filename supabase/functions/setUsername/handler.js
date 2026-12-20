import { createClientFromRequest } from '../_shared/sdk.js';
import { isUsernameValid } from '../_shared/gamification.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const validation = isUsernameValid(body.username, { isAdmin: user.role === 'admin' });
    if (!validation.valid) return Response.json({ error: validation.error }, { status: 400 });

    // Check uniqueness across all profiles
    const existing = await api.asServiceRole.entities.UserProfile.filter({ username: validation.normalized });
    if (existing.length > 0 && existing[0].created_by_id !== user.id) {
      return Response.json({ error: 'Benutzername bereits vergeben.' }, { status: 409 });
    }

    // Find or create the user's profile
    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length > 0) {
      await api.asServiceRole.entities.UserProfile.update(profiles[0].id, { username: validation.normalized });
    } else {
      await api.asServiceRole.entities.UserProfile.create({ created_by_id: user.id, username: validation.normalized, points: 0, coins: 0 });
    }

    return Response.json({ username: validation.normalized });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}