export default async function(req) {
  try {
    const body = await req.json();
    const { latitude, longitude, radius } = body;

    if (latitude == null || longitude == null) {
      return Response.json({ error: 'latitude and longitude required' }, { status: 400 });
    }

    const r = radius || 5000;
    const query = `[out:json][timeout:40];(node["shop"="tobacco"](around:${r},${latitude},${longitude});node["tobacco"="yes"](around:${r},${latitude},${longitude});node["sells:tobacco"="yes"](around:${r},${latitude},${longitude}););out body;`;

    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    ];

    let data = null;
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(query)
        });

        if (response.ok) {
          data = await response.json();
          break;
        } else {
          lastError = `${endpoint} returned ${response.status}`;
        }
      } catch (e) {
        lastError = e.message;
      }
    }

    if (!data) {
      return Response.json({ error: lastError || 'All Overpass endpoints failed' }, { status: 502 });
    }

    // Current time in Berlin timezone
    const now = new Date();
    const berlinStr = now.toLocaleString('en-US', { timeZone: 'Europe/Berlin' });
    const berlinNow = new Date(berlinStr);
    const currentDay = berlinNow.getDay();
    const currentMinutes = berlinNow.getHours() * 60 + berlinNow.getMinutes();

    const typeLabels = {
      tobacco: 'Tabakladen',
      kiosk: 'Kiosk',
      convenience: 'Convenience-Store',
      supermarket: 'Supermarkt',
      newsagent: 'Zeitschriftenladen',
      fuel: 'Tankstelle',
    };

    const seen = new Set();
    const shops = (data.elements || [])
      .map(el => {
        const tags = el.tags || {};
        const lat = el.lat ?? el.center?.lat;
        const lon = el.lon ?? el.center?.lon;
        if (lat == null || lon == null) return null;

        const id = String(el.id);
        if (seen.has(id)) return null;
        seen.add(id);

        const openingHours = tags.opening_hours || '';
        const shopType = tags.shop || (tags.amenity === 'fuel' ? 'fuel' : 'shop');
        const typeLabel = typeLabels[shopType] || 'Tabak-Angebot';

        return {
          osm_id: id,
          name: tags.name || tags.brand || typeLabel,
          latitude: lat,
          longitude: lon,
          shop_type: shopType,
          type_label: typeLabel,
          opening_hours: openingHours,
          status: parseOpeningStatus(openingHours, currentDay, currentMinutes),
          source: 'osm'
        };
      })
      .filter(Boolean);

    return Response.json({ shops });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

function parseOpeningStatus(openingHours, currentDay, currentMinutes) {
  if (!openingHours) return 'unknown';
  if (openingHours === '24/7' || openingHours === 'open') return 'open';

  const rules = openingHours.split(';').map(r => r.trim());

  for (const rule of rules) {
    if (rule === 'off' || rule === 'closed' || rule.endsWith(' off')) continue;

    const match = rule.match(/^([A-Za-z]+(?:-[A-Za-z]+)?(?:,[A-Za-z]+(?:-[A-Za-z]+)?)*)\s+(.+)$/);
    if (!match) continue;

    const dayPart = match[1];
    const timePart = match[2];

    const days = parseDays(dayPart);
    if (!days.includes(currentDay)) continue;

    const timeRanges = timePart.split(',').map(t => t.trim());
    for (const tr of timeRanges) {
      const timeMatch = tr.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
      if (!timeMatch) continue;

      const openMin = parseInt(timeMatch[1]) * 60 + parseInt(timeMatch[2]);
      const closeMin = parseInt(timeMatch[3]) * 60 + parseInt(timeMatch[4]);

      if (currentMinutes >= openMin && currentMinutes < closeMin) {
        const minutesUntilClose = closeMin - currentMinutes;
        return minutesUntilClose <= 60 ? 'closing_soon' : 'open';
      }
    }
  }

  return 'closed';
}

function parseDays(dayPart) {
  const dayMap = { Su: 0, Mo: 1, Tu: 2, We: 3, Th: 4, Fr: 5, Sa: 6 };
  const days = [];
  const groups = dayPart.split(',');

  for (const group of groups) {
    const trimmed = group.trim();
    const rangeMatch = trimmed.match(/^(\w{2})-(\w{2})$/);
    if (rangeMatch) {
      const start = dayMap[rangeMatch[1]];
      const end = dayMap[rangeMatch[2]];
      if (start !== undefined && end !== undefined) {
        if (start <= end) {
          for (let i = start; i <= end; i++) days.push(i);
        } else {
          for (let i = start; i <= 6; i++) days.push(i);
          for (let i = 0; i <= end; i++) days.push(i);
        }
      }
    } else {
      const day = dayMap[trimmed];
      if (day !== undefined) days.push(day);
    }
  }

  return days;
}