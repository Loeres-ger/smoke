import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { offer_id, action } = body;
    if (!offer_id || !['accept', 'decline', 'cancel'].includes(action)) {
      return Response.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
    }

    const offers = await api.asServiceRole.entities.TradeOffer.filter({ id: offer_id });
    const offer = offers[0];
    if (!offer) return Response.json({ error: 'Angebot nicht gefunden.' }, { status: 404 });
    if (offer.status !== 'pending') {
      return Response.json({ error: 'Dieses Angebot ist nicht mehr offen.' }, { status: 400 });
    }

    if (action === 'cancel') {
      if (offer.from_user_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });
      await api.asServiceRole.entities.TradeOffer.update(offer.id, { status: 'cancelled' });
      return Response.json({ success: true });
    }

    if (offer.to_user_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    if (action === 'decline') {
      await api.asServiceRole.entities.TradeOffer.update(offer.id, { status: 'declined' });
      return Response.json({ success: true });
    }

    // Accept: re-validate both sides, then swap ownership.
    const [offered, requested] = await Promise.all([
      api.asServiceRole.entities.UserItem.filter({ id: offer.offered_item_id }),
      api.asServiceRole.entities.UserItem.filter({ id: offer.requested_item_id }),
    ]);
    if (offered.length === 0 || offered[0].owner_id !== offer.from_user_id) {
      return Response.json({ error: 'Der angebotene Artikel ist nicht mehr verfügbar.' }, { status: 400 });
    }
    if (requested.length === 0 || requested[0].owner_id !== offer.to_user_id) {
      return Response.json({ error: 'Der gewünschte Artikel ist nicht mehr verfügbar.' }, { status: 400 });
    }

    // Each collectible stays unique — nobody may end up owning it twice.
    const [mine, theirs] = await Promise.all([
      api.asServiceRole.entities.UserItem.filter({ owner_id: offer.to_user_id, shop_item_id: offered[0].shop_item_id }),
      api.asServiceRole.entities.UserItem.filter({ owner_id: offer.from_user_id, shop_item_id: requested[0].shop_item_id }),
    ]);
    if (mine.length > 0) {
      return Response.json({ error: 'Du besitzt dieses Sammlerstück bereits.' }, { status: 409 });
    }
    if (theirs.length > 0) {
      return Response.json({ error: 'Der andere Nutzer besitzt dieses Sammlerstück bereits.' }, { status: 409 });
    }

    await api.asServiceRole.entities.UserItem.delete(offered[0].id);
    await api.asServiceRole.entities.UserItem.delete(requested[0].id);

    await api.asServiceRole.entities.UserItem.create({
      owner_id: offer.to_user_id,
      shop_item_id: offered[0].shop_item_id,
      shop_item_name: offered[0].shop_item_name || '',
      shop_item_icon: offered[0].shop_item_icon || '',
    });
    await api.asServiceRole.entities.UserItem.create({
      owner_id: offer.from_user_id,
      shop_item_id: requested[0].shop_item_id,
      shop_item_name: requested[0].shop_item_name || '',
      shop_item_icon: requested[0].shop_item_icon || '',
    });

    // Clear a worn title that just changed hands.
    const [fromProfiles, toProfiles] = await Promise.all([
      api.asServiceRole.entities.UserProfile.filter({ created_by_id: offer.from_user_id }),
      api.asServiceRole.entities.UserProfile.filter({ created_by_id: offer.to_user_id }),
    ]);
    if (fromProfiles[0]?.selected_item_id === offered[0].shop_item_id) {
      await api.asServiceRole.entities.UserProfile.update(fromProfiles[0].id, { selected_item_id: '' });
    }
    if (toProfiles[0]?.selected_item_id === requested[0].shop_item_id) {
      await api.asServiceRole.entities.UserProfile.update(toProfiles[0].id, { selected_item_id: '' });
    }

    await api.asServiceRole.entities.TradeOffer.update(offer.id, { status: 'accepted' });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}