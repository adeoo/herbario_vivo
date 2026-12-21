// ============================================================
//  MAP data: São Paulo neighbourhoods (bairros) and green hotspots.
//  A find belongs to the nearest bairro centre (within MAX_KM).
//  To ADD a bairro or park: add a line with its lat/lng.
// ============================================================

export const ZONES = [
  { id: 'centro', name: 'Centro', lat: -23.5489, lng: -46.6388 },
  { id: 'pinheiros', name: 'Pinheiros', lat: -23.5667, lng: -46.6930 },
  { id: 'vila-mariana', name: 'Vila Mariana', lat: -23.5893, lng: -46.6345 },
  { id: 'moema', name: 'Moema', lat: -23.6015, lng: -46.6636 },
  { id: 'mooca', name: 'Mooca', lat: -23.5590, lng: -46.5990 },
  { id: 'tatuape', name: 'Tatuapé', lat: -23.5400, lng: -46.5760 },
  { id: 'santana', name: 'Santana', lat: -23.5000, lng: -46.6250 },
  { id: 'lapa', name: 'Lapa', lat: -23.5230, lng: -46.7040 },
  { id: 'butanta', name: 'Butantã', lat: -23.5710, lng: -46.7400 },
  { id: 'ipiranga', name: 'Ipiranga', lat: -23.5950, lng: -46.6050 },
  { id: 'santo-amaro', name: 'Santo Amaro', lat: -23.6540, lng: -46.7100 },
  { id: 'perdizes', name: 'Perdizes', lat: -23.5360, lng: -46.6770 },
  { id: 'itaquera', name: 'Itaquera', lat: -23.5400, lng: -46.4560 },
  { id: 'jabaquara', name: 'Jabaquara', lat: -23.6450, lng: -46.6420 },
  { id: 'morumbi', name: 'Morumbi', lat: -23.6000, lng: -46.7200 },
  { id: 'freguesia', name: 'Freguesia do Ó', lat: -23.4990, lng: -46.6970 },
  { id: 'penha', name: 'Penha', lat: -23.5280, lng: -46.5420 },
  { id: 'tucuruvi', name: 'Tucuruvi', lat: -23.4800, lng: -46.6040 }
];

export const PARKS = [
  { id: 'ibirapuera', name: 'Ibirapuera', lat: -23.5874, lng: -46.6576 },
  { id: 'botanico', name: 'Jardim Botânico', lat: -23.6411, lng: -46.6197 },
  { id: 'horto', name: 'Horto Florestal', lat: -23.4567, lng: -46.6356 },
  { id: 'villa-lobos', name: 'Villa-Lobos', lat: -23.5466, lng: -46.7225 },
  { id: 'trianon', name: 'Trianon', lat: -23.5614, lng: -46.6566 },
  { id: 'carmo', name: 'Parque do Carmo', lat: -23.5795, lng: -46.4700 },
  { id: 'aclimacao', name: 'Aclimação', lat: -23.5722, lng: -46.6303 },
  { id: 'agua-branca', name: 'Água Branca', lat: -23.5280, lng: -46.6690 }
];

export const OUTSIDE = { id: 'fora', name: { pt: 'Fora de SP', en: 'Outside SP' } };
export const MAX_KM = 6;

// Map drawing area (viewBox 0 0 400 520), north at the top.
export const BOUNDS = { north: -23.43, south: -23.70, west: -46.79, east: -46.42 };
export const MAP_W = 400, MAP_H = 520;

export function project(lat, lng) {
  const x = ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * MAP_W;
  const y = ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * MAP_H;
  return { x, y };
}

export function distKm(aLat, aLng, bLat, bLng) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (bLat - aLat) * r, dLng = (bLng - aLng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function zoneFor(lat, lng) {
  if (lat == null || lng == null) return null;
  let best = null, bd = Infinity;
  for (const z of ZONES) { const d = distKm(lat, lng, z.lat, z.lng); if (d < bd) { bd = d; best = z; } }
  return bd <= MAX_KM ? best.id : OUTSIDE.id;
}

export function nearbyZones(id, km = 7) {
  const z = ZONES.find(x => x.id === id);
  if (!z) return [];
  return ZONES.filter(o => o.id !== id && distKm(z.lat, z.lng, o.lat, o.lng) <= km).map(o => o.id);
}
