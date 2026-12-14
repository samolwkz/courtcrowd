// Browser version of the court map, using Leaflet + OpenStreetMap (free, no API key).
// Only used for previewing in a web browser; the phone app uses CourtMap.tsx.
import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import type { CourtMapProps } from './CourtMap';
import { START_REGION, START_ZOOM_WEB } from './mapRegion';

// Listens for clicks on empty map space.
function MapClickListener({ onClick }: { onClick: () => void }) {
  useMapEvents({ click: onClick });
  return null;
}

export default function CourtMap({ courts, selectedId, onSelectCourt, onClearSelection }: CourtMapProps) {
  return (
    <MapContainer
      center={[START_REGION.latitude, START_REGION.longitude]}
      zoom={START_ZOOM_WEB}
      style={{ position: 'absolute', inset: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickListener onClick={onClearSelection} />
      {courts.map((court) => (
        // CircleMarker = a round pin drawn by the browser (no image files needed).
        <CircleMarker
          key={court.id}
          center={[court.latitude, court.longitude]}
          radius={court.id === selectedId ? 13 : 10}
          pathOptions={{
            color: '#ffffff',
            weight: 2,
            fillColor: court.id === selectedId ? '#1d4ed8' : '#e5383b',
            fillOpacity: 1,
            bubblingMouseEvents: false, // clicking a pin shouldn't also count as clicking the map
          }}
          eventHandlers={{ click: () => onSelectCourt(court) }}
        />
      ))}
    </MapContainer>
  );
}
