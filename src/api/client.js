// App-wide backend client on top of Supabase:
//   api.entities.X        database tables (Row Level Security applies)
//   api.auth              sign-in, sign-up, current user
//   api.functions.invoke  Edge Functions in supabase/functions
//   api.integrations.Core file uploads
import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { makeEntities, ApiError } from '../../supabase/functions/_shared/entities.js';
import { appUrl } from '@/lib/appUrl';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env.local');
}

export const supabase = createClient(url, anonKey);

// Where supabase-js keeps the login session in localStorage (listed on /cookies).
export const SUPABASE_STORAGE_KEY = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;

// Where links in Smoke e-mails lead: in the Android app a custom scheme opens
// the app itself (see AndroidManifest.xml), on the web the current site.
export const APP_LINK_SCHEME = 'app.kippenradar.smoke';
const appLinkBase = () => (Capacitor.isNativePlatform() ? `${APP_LINK_SCHEME}:/` : window.location.origin + appUrl('/').replace(/\/$/, ''));

const PUBLIC_BUCKET = 'public-files';
const PRIVATE_BUCKET = 'private-files';

function fail(error) {
  throw new ApiError(error.message, error.status || 400, error);
}

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user?.id;
  if (!id) throw new ApiError('Not authenticated', 401);
  return id;
}

async function invoke(name, body = {}) {
  const { data: session } = await supabase.auth.getSession();
  const res = await fetch(`${url}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${session.session?.access_token || anonKey}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status})`, res.status, data);
  return { data, status: res.status };
}

async function upload(bucket, file) {
  const userId = await currentUserId();
  const ext = file.name?.includes('.') ? file.name.split('.').pop().toLowerCase() : 'bin';
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
  if (error) fail(error);
  return path;
}

const auth = {
  async me() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw new ApiError('Not authenticated', 401);
    const { data: row, error: rowError } = await supabase.from('users').select('*').eq('id', data.user.id).single();
    if (rowError) throw new ApiError(rowError.message, 403, rowError);
    return { ...row, email: data.user.email };
  },
  async isAuthenticated() {
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session);
  },
  async updateMe(fields) {
    const id = await currentUserId();
    const { data, error } = await supabase.from('users').update(fields).eq('id', id).select().single();
    if (error) fail(error);
    return data;
  },
  async loginViaEmailPassword(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) fail(error);
    return data;
  },
  async loginWithProvider(provider, returnTo = '/') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: new URL(returnTo, window.location.origin).href },
    });
    if (error) fail(error);
  },
  // Resolves to { needsVerification } — false when email confirmation is
  // switched off in Supabase and the user is signed in right away.
  async register({ email, password }) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) fail(error);
    // Supabase answers a sign-up for an existing email with a user without identities.
    if (data.user && data.user.identities?.length === 0) {
      throw new ApiError('Für diese E-Mail gibt es schon ein Konto. Melde dich an oder setze dein Passwort zurück.', 409);
    }
    return { needsVerification: !data.session };
  },
  async verifyOtp({ email, otpCode }) {
    const { data, error } = await supabase.auth.verifyOtp({ email, token: otpCode, type: 'email' });
    if (error) fail(error);
    return data;
  },
  async resendOtp(email) {
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) fail(error);
  },
  async resetPasswordRequest(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appLinkBase()}/reset-password`,
    });
    if (error) fail(error);
  },
  // Called on /reset-password, where the link from the email signed the user in.
  async resetPassword({ newPassword }) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) fail(error);
  },
  async logout(redirectUrl) {
    await supabase.auth.signOut();
    if (redirectUrl) window.location.href = redirectUrl;
  },
  async redirectToLogin(returnUrl = window.location.href) {
    // Drop a stale session first, otherwise the app would bounce straight back.
    await supabase.auth.signOut({ scope: 'local' });
    const target = new URL(returnUrl, window.location.origin);
    const home = appUrl('/');
    const returnTo = target.origin === window.location.origin ? target.pathname + target.search : home;
    window.location.href = appUrl('/login') + (returnTo !== home ? '?returnTo=' + encodeURIComponent(returnTo) : '');
  },
};

export const api = {
  auth,
  entities: makeEntities(supabase, {
    // Deleting an account needs the service role, so it runs as an Edge Function.
    User: { delete: () => invoke('deleteUserAccount') },
  }),
  functions: { invoke },
  integrations: {
    Core: {
      async UploadPublicFile({ file }) {
        const path = await upload(PUBLIC_BUCKET, file);
        return { file_url: supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(path).data.publicUrl };
      },
      // Private files are only reachable through signed URLs from Edge Functions.
      async UploadPrivateFile({ file }) {
        return { file_uri: await upload(PRIVATE_BUCKET, file) };
      },
    },
  },
};
