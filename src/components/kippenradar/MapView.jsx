import React, { useEffect } from 'react';
import { MapContainer, Marker, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import VectorBasemap from './VectorBasemap';

const userIcon = L.divIcon({
  className: 'kr-user-marker',
  html: '<div class="kr-user-dot"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const activeIcon = L.divIcon({
  className: 'kr-machine-marker',
  html: '<div class="kr-machine-dot kr-dot-active"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const emptyIcon = L.divIcon({
  className: 'kr-machine-marker',
  html: '<div class="kr-machine-dot kr-dot-empty"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const defectiveIcon = L.divIcon({
  className: 'kr-machine-marker',
  html: '<div class="kr-machine-dot kr-dot-defective"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const cartSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>';

const shopOpenIcon = L.divIcon({
  className: 'kr-shop-marker',
  html: `<div class="kr-shop-icon kr-shop-open">${cartSvg}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});
const shopClosedIcon = L.divIcon({
  className: 'kr-shop-marker',
  html: `<div class="kr-shop-icon kr-shop-closed">${cartSvg}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});
const shopClosingIcon = L.divIcon({
  className: 'kr-shop-marker',
  html: `<div class="kr-shop-icon kr-shop-closing">${cartSvg}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

// Leaflet measures its container only once. The page slides in when the map is
// created, so the first measurement is too small and only a strip of tiles
// loads. Re-measure whenever the container's size changes.
function SizeWatcher() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function MapController({ center, searchLocation, selectedMachine, selectedShop, recenterKey }) {
  const map = useMap();

  useEffect(() => {
    if (center) map.setView(center, 14);
  }, [center?.[0], center?.[1]]);

  useEffect(() => {
    if (recenterKey) {
      const target = searchLocation || center;
      if (target) map.flyTo(target, 15, { duration: 0.5 });
    }
  }, [recenterKey]);

  useEffect(() => {
    if (searchLocation) map.flyTo(searchLocation, 14, { duration: 0.6 });
  }, [searchLocation?.[0], searchLocation?.[1]]);

  useEffect(() => {
    if (selectedMachine) {
      map.flyTo([selectedMachine.latitude, selectedMachine.longitude], 16, { duration: 0.4 });
    } else if (selectedShop) {
      map.flyTo([selectedShop.latitude, selectedShop.longitude], 16, { duration: 0.4 });
    }
  }, [selectedMachine, selectedShop]);

  return null;
}

export default function MapView({ userLocation, searchLocation, machines, shops, selectedMachine, selectedShop, onMachineClick, onShopClick, recenterKey }) {
  const center = userLocation || searchLocation || [52.52, 13.405];

  const getIcon = (status) => {
    if (status === 'empty') return emptyIcon;
    if (status === 'defective') return defectiveIcon;
    return activeIcon;
  };

  const getShopIcon = (status) => {
    if (status === 'closed') return shopClosedIcon;
    if (status === 'closing_soon') return shopClosingIcon;
    return shopOpenIcon;
  };

  return (
    <MapContainer
      center={center}
      zoom={14}
      zoomControl={false}
      className="w-full h-full"
      style={{ background: '#0E1013' }}
    >
      <VectorBasemap />
      <SizeWatcher />
      <MapController center={userLocation} searchLocation={searchLocation} selectedMachine={selectedMachine} selectedShop={selectedShop} recenterKey={recenterKey} />

      {userLocation && (
        <>
          <Circle
            center={userLocation}
            radius={80}
            pathOptions={{ color: '#FF8A00', fillColor: '#FF8A00', fillOpacity: 0.08, weight: 1 }}
          />
          <Marker position={userLocation} icon={userIcon} />
        </>
      )}

      {machines.map(m => (
        <Marker
          key={m.osm_id || m.id}
          position={[m.latitude, m.longitude]}
          icon={getIcon(m.status)}
          eventHandlers={{ click: () => onMachineClick(m) }}
        />
      ))}

      {shops.map(s => (
        <Marker
          key={'shop-' + s.osm_id}
          position={[s.latitude, s.longitude]}
          icon={getShopIcon(s.status)}
          eventHandlers={{ click: () => onShopClick(s) }}
        />
      ))}
    </MapContainer>
  );
}