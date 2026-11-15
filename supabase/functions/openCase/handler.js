import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { case_id } = body;
    if (!case_id) return Response.json({ error: 'Schachtel-ID erforderlich.' }, { status: 400 });

    const packs = await api.asServiceRole.entities.ShopItem.filter({ id: case_id });
    const pack = packs[0];
    if (!pack || pack.type !== 'case') return Response.json({ error: 'Schachtel nicht gefunden.' }, { status: 404 });
    if (!pack.active) return Response.json({ error: 'Schachtel nicht verfügbar.' }, { status: 400 });

    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length === 0) return Response.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    const profile = profiles[0];

    if ((profile.coins || 0) < pack.price) {
      return Response.json({ error: 'Nicht genug Münzen.' }, { status: 400 });
    }

    const titles = await api.asServiceRole.entities.ShopItem.filter({ type: 'title', case_id, active: true });
    if (titles.length === 0) {
      return Response.json({ error: 'Diese Schachtel enthält noch keine Sammlerstücke.' }, { status: 400 });
    }

    const owned = await api.asServiceRole.entities.UserItem.filter({ owner_id: user.id });
    const ownedIds = new Set(owned.map((o) => o.shop_item_id));
    const pool = titles.filter((t) => !ownedIds.has(t.id));
    if (pool.length === 0) {
      return Response.json({ error: 'Du besitzt bereits alle Sammlerstücke dieser Schachtel.' }, { status: 400 });
    }

    // Weighted draw — rarity "1 aus X" becomes the weight 1/X, so higher X is rarer.
    const weights = pool.map((t) => 1 / Math.max(1, t.rarity || 1));
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total;
    let won = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) { won = pool[i]; break; }
    }

    const newCoins = (profile.coins || 0) - pack.price;
    await api.asServiceRole.entities.UserProfile.update(profile.id, { coins: newCoins });

    await api.asServiceRole.entities.UserItem.create({
      owner_id: user.id,
      shop_item_id: won.id,
      shop_item_name: won.name,
      shop_item_icon: won.icon || '',
    });

    await api.asServiceRole.entities.CurrencyTransaction.create({
      created_by_id: user.id,
      action: 'case_opened',
      amount: -pack.price,
      reason: pack.name + ' geöffnet: ' + won.name,
      related_item_id: pack.id,
    });

    return Response.json({
      success: true,
      newCoins,
      item: {
        id: won.id,
        name: won.name,
        icon: won.icon || '',
        description: won.description || '',
        rarity: won.rarity || 1,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}