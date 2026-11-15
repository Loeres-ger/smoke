// Runs a `(req) => Response` handler as an Edge Function and adds the CORS
// headers the browser needs to call it from the app.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function serve(handler) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
    const res = await handler(req);
    const headers = new Headers(res.headers);
    for (const [key, value] of Object.entries(CORS)) headers.set(key, value);
    return new Response(res.body, { status: res.status, headers });
  });
}
