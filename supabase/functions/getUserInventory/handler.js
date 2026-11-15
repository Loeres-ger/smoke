import { createClientFromRequest } from '../_shared/sdk.js';
import { areFriends } from '../_shared/trading.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { user_id } = body;
    if (!user_id) return Response.json({ error: 'Benutzer-ID erforderlich.' }, { status: 400 });

    if (user_id !== user.id && !(await areFriends(api, user.id, user_id))) {
      return Response.json({ error: 'Inventare kann man nur mit Freunden tauschen.' }, { status: 403 });
    }

    const [owned, profiles, shopItems] = await Promise.all([
      api.asServiceRole.entities.UserItem.filter({ owner_id: user_id }),
      api.asServiceRole.entities.UserProfile.filter({ created_by_id: user_id }),
      api.asServiceRole.entities.ShopItem.list(),
    ]);

    const catalog = new Map(shopItems.map((s) => [s.id, s]));

    const items = owned
      .map((i) => {
        const def = catalog.get(i.shop_item_id);
        return {
          id: i.id,
          shop_item_id: i.shop_item_id,
          name: i.shop_item_name || def?.name || 'Sammlerstück',
          icon: i.shop_item_icon || def?.icon || '',
          description: def?.description || '',
          rarity: def?.rarity || 1,
        };
      })
      .sort((a, b) => (b.rarity || 1) - (a.rarity || 1));

    return Response.json({
      username: profiles[0]?.username || null,
      items,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}