// Social logins shown on the auth pages. Each provider must also be switched on
// in Supabase (Authentication → Sign In / Providers), e.g. VITE_AUTH_PROVIDERS=google,apple
export const authProviders = (import.meta.env.VITE_AUTH_PROVIDERS || '')
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean);
