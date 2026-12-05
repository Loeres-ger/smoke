import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    // The ranking is public; the own position is added only when signed in.
    const user = await api.auth.me();

    const body = await req.json();
    const { scope, city, region } = body;

    let filter = {};
    if (scope === 'local') {
      if (city) filter.city = city;
      else if (region) filter.region = region;
    }

    // Only what the ranking shows; profiles hidden by their owner stay out.
    const publicFields = ({ id, created_by_id, username, points }) => ({ id, created_by_id, username, points });
    const profiles = (await api.asServiceRole.entities.UserProfile.filter(filter, '-points', 100))
      .filter((p) => p.profile_visible !== false)
      .map(publicFields);

    // Get current user's rank position
    let myRank = null;
    const myProfiles = user ? await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id }) : [];
    if (myProfiles.length > 0) {
      const allProfiles = await api.asServiceRole.entities.UserProfile.filter(filter, '-points');
      const index = allProfiles.findIndex((p) => p.created_by_id === user.id);
      myRank = { rank: index + 1, profile: publicFields(myProfiles[0]) };
    }

    return Response.json({ leaderboard: profiles, myRank });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}