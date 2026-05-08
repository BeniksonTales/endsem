import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ISS icon
const issIcon = L.divIcon({
  html: `<div style="
    width:36px; height:36px;
    background: radial-gradient(circle, #6366f1, #06b6d4);
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 0 20px rgba(99,102,241,0.8), 0 0 40px rgba(6,182,212,0.4);
    display:flex; align-items:center; justify-content:center;
    font-size:18px;
  ">🛸</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function PanToISS({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.panTo(position, { animate: true, duration: 1.5 });
  }, [position, map]);
  return null;
}

export default function ISSMap({ issData, path, theme }) {
  const center = issData ? [issData.lat, issData.lng] : [0, 0];

  return (
    <div style={{ width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', minHeight: '340px' }}>
      <MapContainer
        center={center}
        zoom={3}
        style={{ width: '100%', height: '100%', minHeight: '340px' }}
        zoomControl={true}
        attributionControl={false}
      >
        <TileLayer
          url={
            theme === 'light'
              ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              : 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png'
          }
        />
        {issData && (
          <>
            <Marker position={[issData.lat, issData.lng]} icon={issIcon}>
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '160px' }}>
                  <strong>🛸 ISS Live Position</strong><br />
                  Lat: {issData.lat.toFixed(4)}°<br />
                  Lng: {issData.lng.toFixed(4)}°<br />
                  Alt: {issData.altitude?.toFixed(1)} km<br />
                  Speed: {Math.round(issData.speed).toLocaleString()} km/h
                </div>
              </Popup>
            </Marker>
            <PanToISS position={[issData.lat, issData.lng]} />
          </>
        )}
        {path.length > 1 && (
          <Polyline
            positions={path.map(p => [p.lat, p.lng])}
            pathOptions={{ color: '#6366f1', weight: 2.5, opacity: 0.8, dashArray: '6,4' }}
          />
        )}
      </MapContainer>
    </div>
  );
}
