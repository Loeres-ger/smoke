import { createClientFromRequest } from '../_shared/sdk.js';
import { getRankForPoints } from '../_shared/gamification.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { user_id, username } = body;

    let profiles;
    if (user_id) {
      profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user_id });
    } else if (username) {
      profiles = await api.asServiceRole.entities.UserProfile.filter({ username });
    } else {
      profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    }

    if (profiles.length === 0) return Response.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    const profile = profiles[0];

    // Privacy check
    if (!profile.profile_visible && profile.created_by_id !== user.id) {
      return Response.json({ error: 'Profil ist privat.' }, { status: 403 });
    }

    // Gather related data
    const items = await api.asServiceRole.entities.UserItem.filter({ owner_id: profile.created_by_id });
    const ranks = await api.asServiceRole.entities.Rank.list();
    const { current, next } = getRankForPoints(profile.points || 0, ranks);
    const machines = await api.asServiceRole.entities.VendingMachine.filter({ created_by_id: profile.created_by_id });

    let selectedTitle = null;
    if (profile.selected_item_id) {
      const selectedItems = await api.asServiceRole.entities.ShopItem.filter({ id: profile.selected_item_id });
      selectedTitle = selectedItems[0] || null;
    }

    return Response.json({
      profile: {
        ...profile,
        rank: current,
        nextRank: next,
        selectedTitle,
        items,
        machines_count: machines.length,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}