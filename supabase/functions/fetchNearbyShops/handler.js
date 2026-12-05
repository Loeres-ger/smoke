import OpeningHours from 'npm:opening_hours@3';
import { createClientFromRequest, service } from '../_shared/sdk.js';

// Chains that sell tobacco in their German stores, keyed by the OSM
// `brand:wikidata` tag. Only chains with a documented tobacco range are listed;
// e.g. dm, Alnatura, Denns, Bio Company and Asia shops are left out on purpose.
// Sources: Verbraucherzentrale Hamburg checkout study, Lebensmittel Zeitung
// (Aldi Süd, Norma), OLG Celle/Bamberg 2026 (Rossmann, Netto), Aral/REWE To Go.
const TOBACCO_CHAINS = {
  Q41171373: { name: 'Aldi Nord', type: 'supermarket' },
  Q41171672: { name: 'Aldi Süd', type: 'supermarket' },
  Q151954: { name: 'Lidl', type: 'supermarket' },
  Q284688: { name: 'Penny', type: 'supermarket' },
  Q879858: { name: 'Netto Marken-Discount', type: 'supermarket' },
  Q450180: { name: 'Norma', type: 'supermarket' },
  Q701755: { name: 'Edeka', type: 'supermarket' },
  Q16968817: { name: 'Rewe', type: 'supermarket' },
  Q685967: { name: 'Kaufland', type: 'supermarket' },
  Q316004: { name: 'Rossmann', type: 'chemist' },
  Q85224313: { name: 'REWE To Go', type: 'convenience' },
  Q565734: { name: 'Aral', type: 'fuel' },
  Q110716465: { name: 'Shell', type: 'fuel' },
  Q867662: { name: 'Esso', type: 'fuel' },
  Q154037: { name: 'TotalEnergies', type: 'fuel' },
  Q568940: { name: 'JET', type: 'fuel' },
  Q89432390: { name: 'star', type: 'fuel' },
};

const CHAIN_IDS = Object.keys(TOBACCO_CHAINS);
// For the few chain stores mapped without brand:wikidata.
const CHAIN_BY_BRAND = new Map(
  Object.entries(TOBACCO_CHAINS).map(([id, chain]) => [chain.name.toLowerCase(), id]),
);
CHAIN_BY_BRAND.set('total', 'Q154037');
CHAIN_BY_BRAND.set('netto city', 'Q879858');

const TYPE_LABELS = {
  tobacco: 'Tabakladen',
  kiosk: 'Kiosk',
  convenience: 'Convenience-Store',
  supermarket: 'Supermarkt',
  chemist: 'Drogerie',
  newsagent: 'Zeitschriftenladen',
  fuel: 'Tankstelle',
};

// A shop is hidden once this many users reported "kein Tabak".
const NO_TOBACCO_REPORT_LIMIT = 2;

// Shops are fetched per map cell of CELL_SIZE degrees (about 2 km) within
// SEARCH_RADIUS metres of the cell centre, and reused for CACHE_HOURS.
const CELL_SIZE = 0.02;
const SEARCH_RADIUS = 5000;
const CACHE_HOURS = 24;
const OVERPASS_TIMEOUT_MS = 60000;

const OVERPASS_ENDPOINTS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

// Chain matches are narrowed to shop/fuel features first; a bare brand filter
// over every feature in the area is far too slow for Overpass.
function buildQuery(lat, lon, r) {
  const around = `(around:${r},${lat},${lon})`;
  const ids = `"brand:wikidata"~"^(${CHAIN_IDS.join('|')})$"`;
  const brands = `"brand"~"^(${[...CHAIN_BY_BRAND.keys()].join('|')})$",i`;
  const shops = '"shop"~"^(supermarket|chemist|convenience|kiosk)$"';
  return `[out:json][timeout:55];(
    nwr["shop"="tobacco"]${around};
    nwr["tobacco"="yes"]${around};
    nwr["sells:tobacco"="yes"]${around};
    nwr[${shops}][${ids}]${around};
    nwr["amenity"="fuel"][${ids}]${around};
    nwr[${shops}][${brands}][!"brand:wikidata"]${around};
    nwr["amenity"="fuel"][${brands}][!"brand:wikidata"]${around};
  );out center tags;`;
}

// Asks all Overpass servers at once and takes the first good answer; the
// public servers are often overloaded, so a single one is not reliable.
async function queryOverpass(query) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OVERPASS_TIMEOUT_MS);
  try {
    return await Promise.any(OVERPASS_ENDPOINTS.map(async (endpoint) => {
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          // overpass-api.de rejects requests without a User-Agent.
          'User-Agent': 'Smoke-App/1.0',
        },
        body: 'data=' + encodeURIComponent(query),
      });
      if (!response.ok) throw new Error(`${endpoint} returned ${response.status}`);
      return await response.json();
    }));
  } catch {
    throw new Error('OpenStreetMap-Server sind gerade nicht erreichbar.');
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

// Why we are sure this place sells tobacco, or null when we are not.
function tobaccoEvidence(tags) {
  if (tags.tobacco === 'no' || tags['sells:tobacco'] === 'no') return null;
  if (tags.shop === 'tobacco' || tags.tobacco === 'yes' || tags['sells:tobacco'] === 'yes') {
    return { kind: 'tagged', chain: null };
  }

  const chainId = tags['brand:wikidata'] || CHAIN_BY_BRAND.get((tags.brand || '').toLowerCase());
  const chain = chainId && TOBACCO_CHAINS[chainId];
  if (!chain) return null;

  // Unstaffed fuel stations have no shop to buy cigarettes in.
  if (chain.type === 'fuel' && (tags.automated === 'yes' || tags.self_service === 'only' || tags.shop === 'no')) {
    return null;
  }
  return { kind: 'chain', chain };
}

// Wall-clock time in Berlin as a local Date, which is what opening_hours expects.
function berlinNow() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
}

function openingStatus(value, now) {
  if (!value) return { status: 'unknown', next_change: null };
  try {
    const oh = new OpeningHours(value, { address: { country_code: 'de', state: '' } });
    const open = oh.getState(now);
    const next = oh.getNextChange(now);
    const minutesToChange = next ? (next - now) / 60000 : Infinity;
    const status = open ? (minutesToChange <= 60 ? 'closing_soon' : 'open') : 'closed';
    const nextChange = next ? next.toTimeString().slice(0, 5) : null;
    return { status, next_change: nextChange };
  } catch {
    return { status: 'unknown', next_change: null };
  }
}

// Turns Overpass elements into shops we are sure sell tobacco.
function toShops(elements) {
  const seen = new Set();
  const shops = [];
  for (const el of elements) {
    const tags = el.tags || {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const osmId = `${el.type}/${el.id}`;
    if (lat == null || lon == null || seen.has(osmId)) continue;
    seen.add(osmId);

    const evidence = tobaccoEvidence(tags);
    if (!evidence) continue;

    const shopType = tags.shop === 'tobacco' ? 'tobacco'
      : tags.amenity === 'fuel' ? 'fuel'
      : tags.shop || evidence.chain?.type || 'shop';
    const typeLabel = TYPE_LABELS[shopType] || 'Tabak-Verkauf';

    shops.push({
      osm_id: osmId,
      name: tags.name || evidence.chain?.name || tags.brand || typeLabel,
      brand: evidence.chain?.name || tags.brand || null,
      latitude: lat,
      longitude: lon,
      shop_type: shopType,
      type_label: typeLabel,
      tobacco_source: evidence.kind,
      opening_hours: tags.opening_hours || '',
      source: 'osm',
    });
  }
  return shops;
}

// Shops for one map cell: from the cache when it is fresh, otherwise from
// Overpass. A stale cache entry is still better than nothing when Overpass fails.
async function shopsForCell(lat, lon) {
  const cellLat = Math.round(lat / CELL_SIZE) * CELL_SIZE;
  const cellLon = Math.round(lon / CELL_SIZE) * CELL_SIZE;
  const cell = `${cellLat.toFixed(2)},${cellLon.toFixed(2)}`;

  const { data: cached } = await service.from('osm_shop_cache').select('*').eq('cell', cell).maybeSingle();
  const ageHours = cached ? (Date.now() - new Date(cached.fetched_at).getTime()) / 3600000 : Infinity;
  if (cached && ageHours < CACHE_HOURS) return cached.shops;

  try {
    const data = await queryOverpass(buildQuery(cellLat, cellLon, SEARCH_RADIUS));
    const shops = toShops(data.elements || []);
    await service.from('osm_shop_cache').upsert({ cell, shops, fetched_at: new Date().toISOString() });
    return shops;
  } catch (error) {
    if (cached) return cached.shops;
    throw error;
  }
}

export default async function(req) {
  try {
    const api = createClientFromRequest(req);
    const { latitude, longitude } = await req.json();
    if (latitude == null || longitude == null) {
      return Response.json({ error: 'latitude and longitude required' }, { status: 400 });
    }

    const shops = await shopsForCell(latitude, longitude);

    // Drop places the community has repeatedly reported as not selling tobacco.
    const counts = new Map();
    if (shops.length > 0) {
      const reports = await api.asServiceRole.entities.ShopReport.filter({
        report_type: 'no_tobacco',
        osm_id: { $in: shops.map((s) => s.osm_id) },
      });
      for (const r of reports) counts.set(r.osm_id, (counts.get(r.osm_id) || 0) + 1);
    }

    // Opening state depends on the current time, so it is never cached.
    const now = berlinNow();
    return Response.json({
      shops: shops
        .filter((s) => (counts.get(s.osm_id) || 0) < NO_TOBACCO_REPORT_LIMIT)
        .map((s) => ({ ...s, ...openingStatus(s.opening_hours, now) })),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
}
