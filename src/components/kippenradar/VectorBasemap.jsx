import { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-leaflet';
import maplibregl from 'maplibre-gl';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-csp-worker.js?url';
import { buildMapStyle } from './mapStyle';

// Vite's dev server breaks MapLibre's built-in worker, so no tiles ever load
// there; serving the official worker file works in dev and in builds.
maplibregl.setWorkerUrl(workerUrl);

const ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> · ' +
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>';

// Follows the `dark` class ThemeContext puts on <html>.
function useIsDark() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const html = document.documentElement;
    const observer = new MutationObserver(() => setDark(html.classList.contains('dark')));
    observer.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

// Vector base map drawn with MapLibre inside the Leaflet map, so markers and
// the rest of the map code stay plain Leaflet.
export default function VectorBasemap() {
  const map = useMap();
  const dark = useIsDark();
  const layerRef = useRef(null);

  // Drop Leaflet's own "🇺🇦 Leaflet" link; the map data credits below stay.
  useEffect(() => {
    map.attributionControl?.setPrefix(false);
  }, [map]);

  useEffect(() => {
    let cancelled = false;
    buildMapStyle(dark).then((style) => {
      if (cancelled) return;
      if (layerRef.current) {
        layerRef.current.getMaplibreMap().setStyle(style);
      } else {
        layerRef.current = maplibreGL({ style, attribution: ATTRIBUTION, interactive: false }).addTo(map);      }
    }).catch((err) => console.error(err));
    return () => { cancelled = true; };
  }, [map, dark]);

  useEffect(() => () => {
    layerRef.current?.remove();
    layerRef.current = null;
  }, [map]);

  return null;
}
