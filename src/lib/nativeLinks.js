import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { supabase, APP_LINK_SCHEME } from '@/api/client';

// In the Android app, links like app.kippenradar.smoke://reset-password#access_token=…
// arrive here. Supabase puts the session into the URL fragment; we sign in
// with it and open the matching page of the app.
export function listenForAppLinks() {
  if (!Capacitor.isNativePlatform()) return;
  App.addListener('appUrlOpen', async ({ url }) => {
    if (!url?.startsWith(`${APP_LINK_SCHEME}:`)) return;
    const link = new URL(url.replace(`${APP_LINK_SCHEME}://`, 'https://app.local/'));
    const params = new URLSearchParams(link.hash.slice(1));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (accessToken && refreshToken) {
      await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    }
    window.location.href = link.pathname || '/';
  });
}
