// Free Supabase projects are paused after 7 days without traffic. This
// scheduled function makes one small read every day to keep Smoke awake.
export default async () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  const res = await fetch(`${url}/rest/v1/rank?select=id&limit=1`, { headers: { apikey: key } });
  console.log(`keepalive: Supabase answered ${res.status}`);
  return new Response(null, { status: res.ok ? 204 : 502 });
};

export const config = { schedule: '@daily' };
