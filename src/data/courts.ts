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

// TODO: replace with real courts near Samuel (placeholder area: Austin, TX).
export const COURTS: Court[] = [
  {
    id: 'court-1',
    name: 'Riverside Park Courts',
    address: '100 Riverside Dr',
    sport: 'pickleball',
    latitude: 30.2585,
    longitude: -97.7466,
    courtCount: 6,
    indoor: false,
  },
  {
    id: 'court-2',
    name: 'Eastside Rec Center',
    address: '2200 E 7th St',
    sport: 'pickleball',
    latitude: 30.2621,
    longitude: -97.7215,
    courtCount: 4,
    indoor: true,
  },
  {
    id: 'court-3',
    name: 'Northgate Community Park',
    address: '4500 N Lamar Blvd',
    sport: 'pickleball',
    latitude: 30.3105,
    longitude: -97.7392,
    courtCount: 8,
    indoor: false,
  },
  {
    id: 'court-4',
    name: 'Southpoint Sports Club',
    address: '1800 S Congress Ave',
    sport: 'pickleball',
    latitude: 30.2442,
    longitude: -97.7509,
    courtCount: 10,
    indoor: true,
  },
  {
    id: 'court-5',
    name: 'Westlake Tennis & Pickleball',
    address: '900 Westlake Dr',
    sport: 'pickleball',
    latitude: 30.2802,
    longitude: -97.7801,
    courtCount: 3,
    indoor: false,
  },
];
