import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { shop_item_id } = body;
    if (!shop_item_id) return Response.json({ error: 'Artikel-ID erforderlich.' }, { status: 400 });

    const item = await api.entities.ShopItem.get(shop_item_id);
    if (!item) return Response.json({ error: 'Artikel nicht gefunden.' }, { status: 404 });
    if (!item.active) return Response.json({ error: 'Artikel nicht verfügbar.' }, { status: 400 });
    if (item.type === 'case') return Response.json({ error: 'Schachteln werden über "Öffnen" gekauft.' }, { status: 400 });

    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length === 0) return Response.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    const profile = profiles[0];

    if ((profile.coins || 0) < item.price) {
      return Response.json({ error: 'Nicht genug Kippenstummel.' }, { status: 400 });
    }

    // Check if already owned
    const owned = await api.asServiceRole.entities.UserItem.filter({
      owner_id: user.id,
      shop_item_id: shop_item_id,
    });
    if (owned.length > 0) {
      return Response.json({ error: 'Bereits im Besitz.' }, { status: 409 });
    }

    // Deduct coins and add item
    const newCoins = (profile.coins || 0) - item.price;
    await api.asServiceRole.entities.UserProfile.update(profile.id, { coins: newCoins });

    await api.asServiceRole.entities.UserItem.create({
      owner_id: user.id,
      shop_item_id: item.id,
      shop_item_name: item.name,
      shop_item_icon: item.icon || '',
    });

    await api.asServiceRole.entities.CurrencyTransaction.create({
      created_by_id: user.id,
      action: 'shop_purchase',
      amount: -item.price,
      reason: 'Kauf: ' + item.name,
      related_item_id: item.id,
    });

    return Response.json({ success: true, newCoins });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}