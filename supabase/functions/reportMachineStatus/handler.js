import { createClientFromRequest } from '../_shared/sdk.js';
import { POINT_VALUES, COIN_VALUES, getRankForPoints } from '../_shared/gamification.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { machine_id, osm_id, status, machine_data } = body;
    if (!status) return Response.json({ error: 'Status erforderlich.' }, { status: 400 });

    const profiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles.length === 0) return Response.json({ error: 'Bitte zuerst einen Benutzernamen festlegen.' }, { status: 404 });
    const profile = profiles[0];

    // Anti-farm: check if user already reported this machine
    const relatedId = machine_id || osm_id;
    const existingReports = await api.asServiceRole.entities.PointsTransaction.filter({
      created_by_id: user.id,
      action: 'report_machine',
      related_machine_id: relatedId,
    });
    if (existingReports.length > 0) {
      return Response.json({ error: 'Du hast diesen Automaten bereits gemeldet.' }, { status: 409 });
    }

    // Update or create the machine record
    if (machine_id) {
      const machine = await api.asServiceRole.entities.VendingMachine.get(machine_id);
      await api.asServiceRole.entities.VendingMachine.update(machine_id, {
        status,
        report_count: (machine.report_count || 0) + 1,
      });
    } else if (osm_id && machine_data) {
      // Only descriptive OSM fields are taken from the request.
      const { name, latitude, longitude, address, operator, brand, payment_cash, payment_card } = machine_data;
      await api.asServiceRole.entities.VendingMachine.create({
        name, latitude, longitude, address, operator, brand, payment_cash, payment_card,
        created_by_id: user.id,
        source: 'osm',
        osm_id,
        status,
        report_count: 1,
      });
    }

    // Award points + coins
    const pointsAward = POINT_VALUES.REPORT_MACHINE;
    const coinsAward = COIN_VALUES.REPORT_MACHINE;
    const newPoints = (profile.points || 0) + pointsAward;
    const newCoins = (profile.coins || 0) + coinsAward;

    const ranks = await api.asServiceRole.entities.Rank.list();
    const { current } = getRankForPoints(newPoints, ranks);
    const rankUp = current && current.id !== profile.rank_id;

    await api.asServiceRole.entities.UserProfile.update(profile.id, {
      points: newPoints,
      coins: newCoins,
      rank_id: current?.id || null,
    });

    await api.asServiceRole.entities.PointsTransaction.create({
      created_by_id: user.id,
      action: 'report_machine',
      points: pointsAward,
      related_machine_id: relatedId,
      reason: 'Automaten-Status gemeldet: ' + status,
    });

    await api.asServiceRole.entities.CurrencyTransaction.create({
      created_by_id: user.id,
      action: 'report_machine',
      amount: coinsAward,
      reason: 'Automaten-Status gemeldet',
    });

    return Response.json({ pointsAward, coinsAward, newRank: current, rankUp });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}