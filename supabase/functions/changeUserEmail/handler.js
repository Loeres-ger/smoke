import { createClientFromRequest } from '../_shared/sdk.js';

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const user = await api.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const { newEmail, currentPassword } = body;

    if (!newEmail || !currentPassword) {
      return Response.json({ error: 'E-Mail und Passwort erforderlich' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return Response.json({ error: 'Ungültige E-Mail-Adresse' }, { status: 400 });
    }

    if (newEmail.toLowerCase() === (user.email || '').toLowerCase()) {
      return Response.json({ error: 'Die neue E-Mail entspricht der aktuellen' }, { status: 400 });
    }

    if (!(await api.auth.verifyPassword(user.email, currentPassword))) {
      return Response.json({ error: 'Aktuelles Passwort ist falsch' }, { status: 400 });
    }

    // Update email via service role
    await api.asServiceRole.entities.User.update(user.id, { email: newEmail });

    // Send confirmation email (non-critical)
    try {
      await api.asServiceRole.integrations.Core.SendEmail({
        to: newEmail,
        subject: 'E-Mail-Adresse geändert',
        body: `Hallo,\n\ndeine E-Mail-Adresse wurde erfolgreich zu ${newEmail} geändert.\n\nFalls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend den Support.`
      });
    } catch (e) {
      // Email sending failure is non-critical
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}