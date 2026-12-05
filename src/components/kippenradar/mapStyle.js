// Smoke's own map look. The geometry comes from OpenFreeMap's free vector tiles
// (OpenStreetMap data); every color here is ours and replaces the base style's.
const BASE_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

const PALETTES = {
  light: {
    background: '#F4F3EF',
    residential: '#EFEDE8',
    park: '#DCEBD3',
    water: '#BCD9EC',
    building: '#E7E4DE',
    buildingOutline: '#DCD8D0',
    road: '#FFFFFF',
    roadCasing: '#E3DFD8',
    motorway: '#FFDDB3',
    motorwayCasing: '#F3C389',
    path: '#E2DED6',
    rail: '#D3CFC7',
    boundary: '#C9C4BB',
    label: '#5E636B',
    labelStrong: '#24272D',
    labelWater: '#4F7EA0',
    halo: '#F4F3EF',
  },
  dark: {
    background: '#111317',
    residential: '#14171C',
    park: '#142119',
    water: '#0E1D2B',
    building: '#1A1E24',
    buildingOutline: '#20252C',
    road: '#262A31',
    roadCasing: '#181B20',
    motorway: '#4D3520',
    motorwayCasing: '#2C2016',
    path: '#20242A',
    rail: '#2A2E35',
    boundary: '#3A3F47',
    label: '#8C939D',
    labelStrong: '#D3D8DF',
    labelWater: '#5E8CB0',
    halo: '#111317',
  },
};

// German names first, then the Latin-script name OpenFreeMap provides.
const NAME = ['coalesce', ['get', 'name:de'], ['get', 'name:latin'], ['get', 'name']];

// [layer id pattern, paint properties] — first match wins. Only properties of
// the layer's own type are applied (line-* to lines, fill-* to fills, text-* to
// labels), so one rule can cover mixed layers.
function rules(c) {
  return [
    [/^background$/, { 'background-color': c.background }],
    [/^landuse_residential$/, { 'fill-color': c.residential, 'fill-opacity': 1 }],
    [/^(park|landcover_wood)$/, { 'fill-color': c.park, 'fill-opacity': 1 }],
    [/^water$/, { 'fill-color': c.water }],
    [/^waterway$/, { 'line-color': c.water }],
    [/^building$/, { 'fill-color': c.building, 'fill-outline-color': c.buildingOutline }],
    [/^aeroway/, { 'line-color': c.path, 'fill-color': c.building }],
    [/motorway.*casing/, { 'line-color': c.motorwayCasing, 'line-dasharray': undefined }],
    [/motorway_(inner|bridge_inner)$/, { 'line-color': c.motorway }],
    [/_subtle$/, { 'line-color': c.road }],
    [/^highway_major_casing$/, { 'line-color': c.roadCasing, 'line-dasharray': undefined }],
    [/^highway_major_inner$/, { 'line-color': c.road }],
    [/^highway_minor$/, { 'line-color': c.road, 'line-opacity': 1 }],
    [/^(highway_path|road_pier)$/, { 'line-color': c.path }],
    [/^road_area_pier$/, { 'fill-color': c.path }],
    [/^railway/, { 'line-color': c.rail }],
    [/^boundary/, { 'line-color': c.boundary }],
    [/^(water|waterway)_.*label$/, { 'text-color': c.labelWater, 'text-halo-color': c.halo }],
    [/^label_(city|city_capital|country|state)/, { 'text-color': c.labelStrong, 'text-halo-color': c.halo }],
    [/(label|name)/, { 'text-color': c.label, 'text-halo-color': c.halo, 'text-halo-width': 1.2 }],
  ];
}

// Road number shields and the low-zoom relief raster add noise without helping.
const HIDDEN = /shield|^ne2_shaded$/;

let baseStylePromise;
function loadBaseStyle() {
  baseStylePromise ??= fetch(BASE_STYLE_URL).then((res) => {
    if (!res.ok) throw new Error(`Map style failed to load (${res.status})`);
    return res.json();
  });
  return baseStylePromise;
}

export async function buildMapStyle(dark) {
  const base = await loadBaseStyle();
  const palette = dark ? PALETTES.dark : PALETTES.light;
  const ruleList = rules(palette);

  const layers = base.layers.map((layer) => {
    const next = { ...layer, paint: { ...layer.paint }, layout: { ...layer.layout } };
    if (HIDDEN.test(layer.id) || HIDDEN.test(layer.source || '')) next.layout.visibility = 'none';

    const rule = ruleList.find(([pattern]) => pattern.test(layer.id));
    if (rule) {
      for (const [key, value] of Object.entries(rule[1])) {
        const kind = key.split('-')[0];
        if (kind !== layer.type && !(layer.type === 'symbol' && kind === 'text')) continue;
        if (value === undefined) delete next.paint[key];
        else next.paint[key] = value;
      }
    }
    if (layer.layout?.['text-field'] && !/shield/.test(layer.id)) next.layout['text-field'] = NAME;
    return next;
  });

  return { ...base, layers };
}
