import { createClientFromRequest } from '../_shared/sdk.js';
import { POINT_VALUES, COIN_VALUES, getRankForPoints } from '../_shared/gamification.js';

function distance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { latitude, longitude, payment_cash, payment_card, photo_url } = body;
    if (!latitude || !longitude) return Response.json({ error: 'Koordinaten erforderlich.' }, { status: 400 });
    if (!photo_url) return Response.json({ error: 'Foto erforderlich.' }, { status: 400 });

    // Ensure user has a profile
    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length === 0) return Response.json({ error: 'Bitte zuerst einen Benutzernamen festlegen.' }, { status: 404 });
    const profile = profiles[0];

    // Duplicate check: no existing machine within 50m
    const existingMachines = await api.asServiceRole.entities.VendingMachine.list();
    for (const m of existingMachines) {
      if (m.latitude && m.longitude) {
        if (distance(latitude, longitude, m.latitude, m.longitude) < 50) {
          return Response.json({ error: 'Hier gibt es bereits einen Automaten.' }, { status: 409 });
        }
      }
    }

    // Only photos uploaded to our own storage, in the user's folder, are accepted.
    const photoPrefix = `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/public/public-files/${user.id}/`;
    if (!String(photo_url).startsWith(photoPrefix)) {
      return Response.json({ error: 'Ungültiges Foto.' }, { status: 400 });
    }

    // Create the machine
    const machine = await api.asServiceRole.entities.VendingMachine.create({
      created_by_id: user.id,
      name: 'Zigarettenautomat',
      latitude,
      longitude,
      payment_cash: payment_cash !== false,
      payment_card: payment_card === true,
      photo_url,
      source: 'user',
      verified: false,
      status: 'active',
      report_count: 0,
    });

    // Award points + coins
    const pointsAward = POINT_VALUES.NEW_MACHINE + POINT_VALUES.PHOTO_BONUS;
    const coinsAward = COIN_VALUES.NEW_MACHINE;
    const newPoints = (profile.points || 0) + pointsAward;
    const newCoins = (profile.coins || 0) + coinsAward;

    const ranks = await api.asServiceRole.entities.Rank.list();
    const { current } = getRankForPoints(newPoints, ranks);
    const previousRank = profile.rank_id;
    const rankUp = current && current.id !== previousRank;

    await api.asServiceRole.entities.UserProfile.update(profile.id, {
      points: newPoints,
      coins: newCoins,
      rank_id: current?.id || null,
    });

    await api.asServiceRole.entities.PointsTransaction.create({
      created_by_id: user.id,
      action: 'new_machine',
      points: pointsAward,
      related_machine_id: machine.id,
      reason: 'Neuen Automaten gemeldet + Foto-Bonus',
    });

    await api.asServiceRole.entities.CurrencyTransaction.create({
      created_by_id: user.id,
      action: 'new_machine',
      amount: coinsAward,
      reason: 'Neuen Automaten gemeldet',
    });

    return Response.json({ machine, pointsAward, coinsAward, newRank: current, rankUp });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}