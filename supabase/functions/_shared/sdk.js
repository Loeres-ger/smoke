// Server-side client for Edge Functions:
//   const api = createClientFromRequest(req);
//   const user = await api.auth.me();               // null when not signed in
//   api.entities.X                                  // as the caller (RLS applies)
//   api.asServiceRole.entities.X                    // full access, bypasses RLS
import { createClient } from 'npm:@supabase/supabase-js@2';
import { makeEntities } from './entities.js';

const url = Deno.env.get('SUPABASE_URL');
const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

export const service = createClient(url, serviceKey, noSession);

const PRIVATE_BUCKET = 'private-files';

const serviceUserOverrides = {
  async update(id, data) {
    const { email, ...rest } = data;
    if (email) {
      const { error } = await service.auth.admin.updateUserById(id, { email, email_confirm: true });
      if (error) throw new Error(error.message);
    }
    if (Object.keys(rest).length === 0) {
      const { data: row } = await service.from('users').select('*').eq('id', id).single();
      return row;
    }
    const { data: row, error } = await service.from('users').update(rest).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return row;
  },
  // Deleting the auth account cascades to public.users.
  async delete(id) {
    const { error } = await service.auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);
    return { success: true };
  },
};

const integrations = {
  Core: {
    // No mail provider is wired up yet; mails are logged instead of sent.
    async SendEmail({ to, subject }) {
      console.log(`[SendEmail] skipped (no mail provider): to=${to} subject=${subject}`);
      return { success: false };
    },
    async CreateFileSignedUrl({ file_uri, expires_in = 300 }) {
      const { data, error } = await service.storage.from(PRIVATE_BUCKET).createSignedUrl(file_uri, expires_in);
      if (error) throw new Error(error.message);
      return { signed_url: data.signedUrl };
    },
  },
};

export function createClientFromRequest(req) {
  const authHeader = req.headers.get('Authorization') || '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '');
  // Only real user tokens (JWTs) count as a signed-in caller.
  const isUserToken = jwt && jwt !== anonKey && jwt.split('.').length === 3;

  const userClient = createClient(url, anonKey, {
    ...noSession,
    global: isUserToken ? { headers: { Authorization: `Bearer ${jwt}` } } : {},
  });

  let mePromise;
  const me = () => (mePromise ??= (async () => {
    if (!isUserToken) return null;
    const { data, error } = await service.auth.getUser(jwt);
    if (error || !data.user) return null;
    const { data: row } = await service.from('users').select('*').eq('id', data.user.id).maybeSingle();
    return { ...row, id: data.user.id, email: data.user.email };
  })());

  return {
    auth: {
      me,
      async verifyPassword(email, password) {
        const probe = createClient(url, anonKey, noSession);
        const { error } = await probe.auth.signInWithPassword({ email, password });
        return !error;
      },
    },
    entities: makeEntities(userClient),
    asServiceRole: {
      entities: makeEntities(service, { User: serviceUserOverrides }),
      integrations,
    },
  };
}
