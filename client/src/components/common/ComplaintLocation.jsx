import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { Navigation } from "lucide-react";
import { isValidCoords } from "../../utils/geocoding";
import { pinIcon } from "../../utils/mapIcon";

// Address, small map and directions link for a complaint. Complaints without
// coordinates get no map, and directions fall back to the address text.
function ComplaintLocation({ location }) {
  const { address, latitude, longitude } = location || {};
  const hasCoords = isValidCoords(latitude, longitude);
  const destination = hasCoords ? `${latitude},${longitude}` : address;

  return (
    <div className="min-w-0 flex-1">
      <p className="text-xs text-slate">Location</p>
      <p className="text-sm text-ink">{address}</p>

      {hasCoords && (
        <div className="isolate h-44 mt-2 border border-line rounded-lg overflow-hidden">
          <MapContainer
            key={destination}
            center={[latitude, longitude]}
            zoom={15}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
            <Marker position={[latitude, longitude]} icon={pinIcon} interactive={false} alt="Complaint location" />
          </MapContainer>
        </div>
      )}

      {destination && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium text-signal hover:underline"
        >
          <Navigation size={13} />
          Get directions
        </a>
      )}
    </div>
  );
}

export default ComplaintLocation;
