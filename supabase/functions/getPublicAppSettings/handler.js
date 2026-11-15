import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const settings = await api.asServiceRole.entities.AppSettings.list();
    const s = settings[0];
    return Response.json({
      maintenance_mode: s?.maintenance_mode === true,
      maintenance_message: s?.maintenance_message || '',
      registration_enabled: s?.registration_enabled !== false
    });
  } catch (error) {
    return Response.json({
      maintenance_mode: false,
      maintenance_message: '',
      registration_enabled: true
    });
  }
}