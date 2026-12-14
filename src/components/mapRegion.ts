// Where the map starts (Walnut, CA). The deltas control zoom: smaller = more zoomed in.
export const START_REGION = {
  latitude: 34.0203,
  longitude: -117.8654,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

// Leaflet (web map) uses a zoom number instead of deltas.
export const START_ZOOM_WEB = 13;
