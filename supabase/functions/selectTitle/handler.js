import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { shop_item_id } = body;

    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length === 0) return Response.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    const profile = profiles[0];

    if (!shop_item_id) {
      await api.asServiceRole.entities.UserProfile.update(profile.id, { selected_item_id: '' });
      return Response.json({ success: true });
    }

    // Verify ownership
    const owned = await api.asServiceRole.entities.UserItem.filter({
      owner_id: user.id,
      shop_item_id: shop_item_id,
    });
    if (owned.length === 0) {
      return Response.json({ error: 'Du besitzt diesen Titel nicht.' }, { status: 403 });
    }

    await api.asServiceRole.entities.UserProfile.update(profile.id, { selected_item_id: shop_item_id });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}