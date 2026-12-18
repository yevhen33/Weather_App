export type Ocean =
  | 'northAtlantic'
  | 'southAtlantic'
  | 'eastPacific'
  | 'westPacific'
  | 'southPacific'
  | 'northIndian'
  | 'southIndian';

/** The Pacific coast of Central America, from Mexico to Panama: [latitude, longitude]. */
const CENTRAL_AMERICA: [number, number][] = [
  [20, -102],
  [17, -95],
  [14, -87],
  [9, -80],
  [0, -77]
];

/** The part of the ocean a tropical storm is in, or over whose coast it is. Good to a few degrees. */
export function oceanAt(latitude: number, longitude: number): Ocean {
  if (latitude < 0) {
    if (longitude >= 20 && longitude < 135) return 'southIndian';
    return longitude >= -70 && longitude < 20 ? 'southAtlantic' : 'southPacific';
  }
  if (longitude >= 30 && longitude < 100) return 'northIndian';
  if (longitude >= 100) return 'westPacific';
  const coast = CENTRAL_AMERICA.find(([from]) => latitude >= from)?.[1] ?? 0;
  return longitude < coast ? 'eastPacific' : 'northAtlantic';
}
