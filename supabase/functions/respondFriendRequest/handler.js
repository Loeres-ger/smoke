import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { request_id, accept } = body;
    if (!request_id) return Response.json({ error: 'Anfrage-ID erforderlich.' }, { status: 400 });

    const request = await api.asServiceRole.entities.FriendshipRequest.get(request_id);
    if (!request) return Response.json({ error: 'Anfrage nicht gefunden.' }, { status: 404 });
    if (request.to_id !== user.id) return Response.json({ error: 'Nicht berechtigt.' }, { status: 403 });
    if (request.status !== 'pending') return Response.json({ error: 'Anfrage bereits bearbeitet.' }, { status: 409 });

    if (accept) {
      await api.asServiceRole.entities.FriendshipRequest.update(request_id, { status: 'accepted' });

      // Get both usernames
      const senderProfiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: request.created_by_id });
      const receiverProfiles = await api.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
      const sender_username = senderProfiles[0]?.username || '';
      const receiver_username = receiverProfiles[0]?.username || '';

      // Create friendship for current user (accepter)
      await api.asServiceRole.entities.Friendship.create({
        created_by_id: user.id,
        friend_id: request.created_by_id,
        friend_username: sender_username,
      });

      // Create reverse friendship for sender (via service role)
      await api.asServiceRole.entities.Friendship.create({
        created_by_id: request.created_by_id,
        friend_id: user.id,
        friend_username: receiver_username,
      });
    } else {
      await api.asServiceRole.entities.FriendshipRequest.update(request_id, { status: 'declined' });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}