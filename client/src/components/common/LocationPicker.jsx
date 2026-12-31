import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { pinIcon } from "../../utils/mapIcon";

const INDIA_CENTER = [22.5, 78.9];

// Brings the pin into view when it is placed from outside the map (GPS or address)
function KeepPinInView({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    if (latitude === null || longitude === null) return;
    const position = [latitude, longitude];
    if (map.getZoom() < 13 || !map.getBounds().contains(position)) {
      map.setView(position, Math.max(map.getZoom(), 16));
    }
  }, [map, latitude, longitude]);

  return null;
}

function ClickToPlacePin({ onMove }) {
  useMapEvents({ click: (e) => onMove(e.latlng) });
  return null;
}

// Map with one draggable pin. `onChange(latitude, longitude)` fires when the
// citizen drags the pin or clicks somewhere on the map.
function LocationPicker({ latitude, longitude, onChange }) {
  const hasPin = latitude !== null && longitude !== null;

  const handleMove = (latlng) => {
    const { lat, lng } = latlng.wrap();
    onChange(lat, lng);
  };

  return (
    <div className="isolate h-64 border border-line rounded-lg overflow-hidden">
      <MapContainer center={INDIA_CENTER} zoom={4} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <ClickToPlacePin onMove={handleMove} />
        <KeepPinInView latitude={latitude} longitude={longitude} />
        {hasPin && (
          <Marker
            position={[latitude, longitude]}
            icon={pinIcon}
            draggable
            alt="Complaint location"
            eventHandlers={{ dragend: (e) => handleMove(e.target.getLatLng()) }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default LocationPicker;
