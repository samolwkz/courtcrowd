// Placeholder courts for Phase 1. In Phase 4 these will come from the database.
// "sport" is a field (not hard-coded) so the app can later support tennis, padel, etc.

export type Sport = 'pickleball' | 'tennis' | 'basketball' | 'padel';

export type Court = {
  id: string;
  name: string;
  address: string;
  sport: Sport;
  latitude: number;
  longitude: number;
  courtCount: number; // number of playable courts at this location
  indoor: boolean;
};

// Placeholder courts around Walnut, CA. Names and spots are made up for testing;
// Phase 4 replaces them with real courts.
export const COURTS: Court[] = [
  { id: 'court-1', name: 'Sample Court – Central Walnut', address: 'Placeholder address', sport: 'pickleball', latitude: 34.0203, longitude: -117.8654, courtCount: 6, indoor: false },
  { id: 'court-2', name: 'Sample Court – North Walnut', address: 'Placeholder address', sport: 'pickleball', latitude: 34.0395, longitude: -117.8580, courtCount: 4, indoor: false },
  { id: 'court-3', name: 'Sample Indoor Club – East', address: 'Placeholder address', sport: 'pickleball', latitude: 34.0150, longitude: -117.8380, courtCount: 8, indoor: true },
  { id: 'court-4', name: 'Sample Court – South Walnut', address: 'Placeholder address', sport: 'pickleball', latitude: 34.0020, longitude: -117.8700, courtCount: 3, indoor: false },
  { id: 'court-5', name: 'Sample Indoor Club – West', address: 'Placeholder address', sport: 'pickleball', latitude: 34.0260, longitude: -117.8920, courtCount: 10, indoor: true },
];

// Look up one court by its id (used by the court detail screen).
export function getCourtById(id: string): Court | undefined {
  return COURTS.find((court) => court.id === id);
}
