export default async function(req) {
  try {
    const body = await req.json();
    const { latitude, longitude, radius } = body;

    if (latitude == null || longitude == null) {
      return Response.json({ error: 'latitude and longitude required' }, { status: 400 });
    }

    const r = radius || 10000;
    // Broad query: catch cigarettes + tobacco under multiple tagging conventions
    const query = `[out:json][timeout:40];(node["amenity"="vending_machine"]["vending"~"cigarettes|tobacco"](around:${r},${latitude},${longitude});node["vending"~"cigarettes|tobacco"](around:${r},${latitude},${longitude});node["amenity"="vending_machine"]["vending:cigarettes"="yes"](around:${r},${latitude},${longitude});node["amenity"="vending_machine"]["vending:tobacco"="yes"](around:${r},${latitude},${longitude}););out body;`;

    const endpoints = [
      'https://overpass.private.coffee/api/interpreter',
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
          // overpass-api.de rejects requests without a User-Agent.
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Smoke-App/1.0' },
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

    const machines = (data.elements || []).map(el => {
      const tags = el.tags || {};
      const hasCashTag = tags['payment:cash'] != null || tags['payment:coins'] != null;
      const hasCardTag = tags['payment:debit_cards'] === 'yes' || tags['payment:credit_cards'] === 'yes' || tags['payment:contactless'] === 'yes';
      return {
        osm_id: String(el.id),
        name: tags.name || tags.operator || 'Zigarettenautomat',
        latitude: el.lat,
        longitude: el.lon,
        payment_cash: hasCashTag ? (tags['payment:cash'] === 'yes' || tags['payment:coins'] === 'yes') : true,
        payment_card: hasCardTag,
        source: 'osm',
        status: 'active'
      };
    });

    return Response.json({ machines });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}