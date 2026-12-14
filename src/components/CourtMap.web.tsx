// Browser version of the court map, using Leaflet + OpenStreetMap (free, no API key).
// Only used for previewing in a web browser; the phone app uses CourtMap.tsx.
import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import type { Court } from '../data/courts';
import { START_REGION, START_ZOOM_WEB } from './mapRegion';

type Props = { courts: Court[] };

export default function CourtMap({ courts }: Props) {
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
      {courts.map((court) => (
        // CircleMarker = a round pin drawn by the browser (no image files needed).
        <CircleMarker
          key={court.id}
          center={[court.latitude, court.longitude]}
          radius={10}
          pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#e5383b', fillOpacity: 1 }}
        >
          <Popup>
            <strong>{court.name}</strong>
            <br />
            {court.courtCount} courts · {court.indoor ? 'Indoor' : 'Outdoor'}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
