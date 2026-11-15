import { createClientFromRequest } from '../_shared/sdk.js';
import { areFriends } from '../_shared/trading.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { to_user_id, offered_item_id, requested_item_id } = body;
    if (!to_user_id || !offered_item_id || !requested_item_id) {
      return Response.json({ error: 'Unvollständige Anfrage.' }, { status: 400 });
    }
    if (to_user_id === user.id) {
      return Response.json({ error: 'Du kannst dir nicht selbst etwas anbieten.' }, { status: 400 });
    }
    if (offered_item_id === requested_item_id) {
      return Response.json({ error: 'Das sind dieselben Artikel.' }, { status: 400 });
    }

    if (!(await areFriends(api, user.id, to_user_id))) {
      return Response.json({ error: 'Ihr seid nicht befreundet.' }, { status: 403 });
    }

    const [offered, requested] = await Promise.all([
      api.asServiceRole.entities.UserItem.filter({ id: offered_item_id }),
      api.asServiceRole.entities.UserItem.filter({ id: requested_item_id }),
    ]);
    if (offered.length === 0 || offered[0].owner_id !== user.id) {
      return Response.json({ error: 'Du besitzt diesen Artikel nicht.' }, { status: 400 });
    }
    if (requested.length === 0 || requested[0].owner_id !== to_user_id) {
      return Response.json({ error: 'Dieser Artikel gehört nicht zu diesem Nutzer.' }, { status: 400 });
    }

    const existing = await api.asServiceRole.entities.TradeOffer.filter({
      from_user_id: user.id,
      to_user_id,
      offered_item_id,
      requested_item_id,
      status: 'pending',
    });
    if (existing.length > 0) {
      return Response.json({ error: 'Dieses Angebot läuft bereits.' }, { status: 409 });
    }

    const [myProfile, theirProfile] = await Promise.all([
      api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id }),
      api.asServiceRole.entities.UserProfile.filter({ created_by_id: to_user_id }),
    ]);

    const offer = await api.asServiceRole.entities.TradeOffer.create({
      created_by_id: user.id,
      from_user_id: user.id,
      from_username: myProfile[0]?.username || 'Nutzer',
      to_user_id,
      to_username: theirProfile[0]?.username || 'Nutzer',
      offered_item_id,
      offered_item_name: offered[0].shop_item_name || '',
      offered_item_icon: offered[0].shop_item_icon || '',
      requested_item_id,
      requested_item_name: requested[0].shop_item_name || '',
      requested_item_icon: requested[0].shop_item_icon || '',
      status: 'pending',
    });

    return Response.json({ success: true, offer_id: offer.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}