import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { scope, city, region } = body;

    let filter = {};
    if (scope === 'local') {
      if (city) filter.city = city;
      else if (region) filter.region = region;
    }

    const profiles = await api.asServiceRole.entities.UserProfile.filter(filter, '-points', 100);

    // Get current user's rank position
    let myRank = null;
    const myProfiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (myProfiles.length > 0) {
      const allProfiles = await api.asServiceRole.entities.UserProfile.filter(filter, '-points');
      const index = allProfiles.findIndex((p) => p.created_by_id === user.id);
      myRank = { rank: index + 1, profile: myProfiles[0] };
    }

    return Response.json({ leaderboard: profiles, myRank });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}