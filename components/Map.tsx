'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet icons
const getMarkerIcon = (color: string) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <span class="absolute inline-flex h-6 w-6 animate-ping rounded-full opacity-75" style="background-color: ${color}99;"></span>
        <span class="relative inline-flex rounded-full h-4.5 w-4.5 border-2 border-slate-900 shadow-lg" style="background-color: ${color};"></span>
      </div>
    `,
    className: 'custom-leaflet-pin',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    title: string;
    description: string;
    color: string;
    popupContent?: React.ReactNode;
  }>;
  circleRadius?: number; // in meters
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

// Sub-component to capture map click events
function MapEvents({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function Map({ 
  center, 
  zoom = 13, 
  markers = [], 
  circleRadius, 
  onMapClick, 
  interactive = true 
}: MapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900/40 rounded-2xl border border-white/5 backdrop-blur-md">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
          <span className="text-slate-400 text-sm font-medium">Loading Interactive Map...</span>
        </div>
      </div>
    );
  }

  // Set default coordinates if center is empty or invalid
  const mapCenter = center && center[0] && center[1] ? center : [12.9716, 77.5946] as [number, number];

  return (
    <div className="w-full h-full relative overflow-hidden rounded-2xl border border-white/60 shadow-2xl">
      <MapContainer 
        center={mapCenter} 
        zoom={zoom} 
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="w-full h-full"
        style={{ zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" // Dark theme tile layer
        />
        
        {markers.map((marker) => (
          <Marker 
            key={marker.id} 
            position={[marker.lat, marker.lng]} 
            icon={getMarkerIcon(marker.color)}
          >
            <Popup className="custom-popup">
              <div className="text-zinc-100 p-1">
                <h4 className="font-semibold font-display text-sm leading-tight text-white">{marker.title}</h4>
                <p className="text-xs text-zinc-300 mt-1 leading-snug">{marker.description}</p>
                {marker.popupContent && <div className="mt-2">{marker.popupContent}</div>}
              </div>
            </Popup>
          </Marker>
        ))}

        {circleRadius && (
          <Circle 
            center={mapCenter} 
            radius={circleRadius} 
            pathOptions={{
              color: '#4F46E5',
              fillColor: '#4F46E5',
              fillOpacity: 0.15,
              weight: 1.5,
              dashArray: '4, 4'
            }}
          />
        )}

        {onMapClick && <MapEvents onMapClick={onMapClick} />}
      </MapContainer>
    </div>
  );
}
