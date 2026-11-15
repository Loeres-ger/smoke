import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    const body = await req.json();
    const updates = {};
    if (body.maintenance_mode !== undefined) updates.maintenance_mode = body.maintenance_mode === true;
    if (body.maintenance_message !== undefined) updates.maintenance_message = body.maintenance_message || '';
    if (body.registration_enabled !== undefined) updates.registration_enabled = body.registration_enabled === true;

    const settings = await api.asServiceRole.entities.AppSettings.list();
    if (settings.length === 0) {
      await api.asServiceRole.entities.AppSettings.create({
        maintenance_mode: updates.maintenance_mode ?? false,
        maintenance_message: updates.maintenance_message ?? '',
        registration_enabled: updates.registration_enabled ?? true
      });
    } else {
      await api.asServiceRole.entities.AppSettings.update(settings[0].id, updates);
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}