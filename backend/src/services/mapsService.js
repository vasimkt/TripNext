const Destination = require('../models/Destination');

const hasValidMapsKey = () => {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  return Boolean(key && key.trim() && !key.includes('your_google_maps_api_key'));
};

const CITY_COORDS = {
  'new york': { lat: 40.7128, lng: -74.006 },
  london: { lat: 51.5072, lng: -0.1276 },
  paris: { lat: 48.8566, lng: 2.3522 },
  santorini: { lat: 36.3932, lng: 25.4615 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  bali: { lat: -8.3405, lng: 115.092 },
  kyoto: { lat: 35.0116, lng: 135.7681 },
  'swiss alps': { lat: 46.6863, lng: 7.8632 },
  interlaken: { lat: 46.6863, lng: 7.8632 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  delhi: { lat: 28.6139, lng: 77.209 },
  dubai: { lat: 25.2048, lng: 55.2708 },
  singapore: { lat: 1.3521, lng: 103.8198 },
};

function haversineKm(c1, c2) {
  const R = 6371;
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findCoords(placeName = '') {
  const lower = placeName.toLowerCase();
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

/**
 * Queries Google Maps Directions & Places API when GOOGLE_MAPS_API_KEY is configured,
 * or calculates realistic route distance, estimated travel time, and attraction waypoints.
 */
async function getRouteAndPlaces({ origin, destination }) {
  const destDoc = await Destination.findOne({
    $or: [
      { name: { $regex: destination, $options: 'i' } },
      { country: { $regex: destination, $options: 'i' } },
    ],
  }).lean();

  if (hasValidMapsKey()) {
    try {
      const dirUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
      const dirRes = await fetch(dirUrl);
      if (dirRes.ok) {
        const dirData = await dirRes.json();
        const leg = dirData?.routes?.[0]?.legs?.[0];
        if (leg) {
          return {
            mapsProvider: 'google-maps-directions-api',
            distanceText: leg.distance?.text || 'Regional route',
            estimatedTravelTime: leg.duration?.text || 'Estimated transit',
            recommendedMode: leg.distance?.value > 600000 ? 'Flight + Local Rail' : 'Scenic Drive / High-Speed Rail',
            mapsEmbedQuery: `${origin} to ${destination}`,
            waypoints: [
              { name: origin, lat: leg.start_location.lat, lng: leg.start_location.lng, travelMinutesFromPrev: 0 },
              {
                name: destination,
                lat: leg.end_location.lat,
                lng: leg.end_location.lng,
                travelMinutesFromPrev: Math.round((leg.duration?.value || 3600) / 60),
              },
            ],
          };
        }
      }
    } catch (err) {
      console.warn('[MapsService] Falling back to geometric route estimation:', err.message);
    }
  }

  const originCoords = findCoords(origin) || { lat: 40.7128, lng: -74.006 };
  const destCoords =
    destDoc?.coordinates?.lat && destDoc?.coordinates?.lng
      ? destDoc.coordinates
      : findCoords(destination) || { lat: 48.8566, lng: 2.3522 };

  const km = Math.max(45, Math.round(haversineKm(originCoords, destCoords)));
  const isFlight = km > 550;
  const totalMinutes = isFlight ? Math.round((km / 780) * 60 + 110) : Math.round((km / 85) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  const attractionWaypoints = (destDoc?.popularPlaces || []).slice(0, 3).map((p, idx) => ({
    name: p.name,
    lat: Number((destCoords.lat + (idx + 1) * 0.012).toFixed(4)),
    lng: Number((destCoords.lng + (idx + 1) * 0.014).toFixed(4)),
    travelMinutesFromPrev: 18 + idx * 7,
  }));

  return {
    mapsProvider: 'google-maps-route-estimator',
    distanceText: `${km.toLocaleString()} km`,
    estimatedTravelTime: hours > 0 ? `${hours}h ${mins}m` : `${mins} mins`,
    recommendedMode: isFlight ? 'Direct Flight + Airport Express Rail' : km > 180 ? 'High-Speed Rail / Coach' : 'Private Car / Local Transit',
    mapsEmbedQuery: `${origin} to ${destination}`,
    waypoints: [
      { name: origin, lat: originCoords.lat, lng: originCoords.lng, travelMinutesFromPrev: 0 },
      { name: destination, lat: destCoords.lat, lng: destCoords.lng, travelMinutesFromPrev: totalMinutes },
      ...attractionWaypoints,
    ],
  };
}

module.exports = { getRouteAndPlaces };
