import { createClientFromRequest } from '../_shared/sdk.js';
import { getRankForPoints } from '../_shared/gamification.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const { target_user_id, points_delta, coins_delta, reason } = body;
    if (!target_user_id) return Response.json({ error: 'Ziel-Benutzer erforderlich.' }, { status: 400 });

    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: target_user_id });
    if (profiles.length === 0) return Response.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    const profile = profiles[0];

    const newPoints = (profile.points || 0) + (points_delta || 0);
    const newCoins = (profile.coins || 0) + (coins_delta || 0);

    const ranks = await api.asServiceRole.entities.Rank.list();
    const { current } = getRankForPoints(newPoints, ranks);

    await api.asServiceRole.entities.UserProfile.update(profile.id, {
      points: newPoints,
      coins: newCoins,
      rank_id: current?.id || null,
    });

    if (points_delta) {
      await api.asServiceRole.entities.PointsTransaction.create({
        created_by_id: target_user_id,
        action: 'admin_adjustment',
        points: points_delta,
        reason: reason || 'Admin-Anpassung',
      });
    }
    if (coins_delta) {
      await api.asServiceRole.entities.CurrencyTransaction.create({
        created_by_id: target_user_id,
        action: 'admin_adjustment',
        amount: coins_delta,
        reason: reason || 'Admin-Anpassung',
      });
    }

    return Response.json({ success: true, newPoints, newCoins });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}