// ============================================================
//  The cute cartoon look of the real street map.
//  Streets, parks and rivers come from OpenStreetMap (free tiles from
//  OpenFreeMap). Only the things below are drawn; shops, bus stops and
//  most labels are left out on purpose so the map stays calm.
//  To change a colour, edit COLORS. Nothing else needs to change.
// ============================================================

export const TILES = 'https://tiles.openfreemap.org/planet';
export const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

export const COLORS = {
  ground: '#e6e6c6',     // empty land, soft sand, so the trees stand out
  town: '#ece9cf',       // houses area
  park: '#a9c98a',       // parks and squares
  wood: '#97bb78',       // forests
  grass: '#d3deb0',
  water: '#9fcdd0',
  ink: '#6c9a55',        // cartoon outlines (same ink as the cards)
  road: '#f7f6e2',
  roadEdge: '#d6d3ab',
  bigRoad: '#fbf5da',    // avenues, soft yellow
  highway: '#f6e3ae',    // highways, soft orange
  building: '#e9e6c9',
  label: '#4a6b35',
  halo: '#f7fbe6'
};

const C = COLORS;
const FONT = ['Noto Sans Bold'];
const z = (stops) => ['interpolate', ['exponential', 1.5], ['zoom'], ...stops.flat()];

// Fewer streets when zoomed out: avenues first, then medium and local roads.
const LEVELS = [['primary', 9], ['secondary', 11.5], ['tertiary', 12.5]];
const road = (cls, minzoom, id, paint) => ({ id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom, filter: ['==', ['get', 'class'], cls], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint });
const roadEdges = () => [...LEVELS, ['trunk', 12], ['motorway', 12]].map(([c, mz]) => road(c, Math.max(mz, 12), 'edge-' + c,
  { 'line-color': C.ink, 'line-width': z([[12, 2.6], [17, 22]]), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.35, 14, 0.8] }));
const roadFills = () => LEVELS.map(([c, mz]) => road(c, mz, 'road-' + c, { 'line-color': C.bigRoad, 'line-width': z([[9, 0.5], [12, 1.8], [17, 17]]) }));

export function mapStyle() {
  return {
    version: 8,
    glyphs: GLYPHS,
    sources: { osm: { type: 'vector', url: TILES, attribution: '© OpenStreetMap · OpenFreeMap' } },
    layers: [
      { id: 'ground', type: 'background', paint: { 'background-color': C.ground } },
      { id: 'town', type: 'fill', source: 'osm', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail']]], paint: { 'fill-color': C.town } },
      { id: 'grass', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'farmland', 'wetland']]], paint: { 'fill-color': C.grass } },
      { id: 'wood', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': C.wood } },
      { id: 'park', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': C.park } },
      { id: 'park-line', type: 'line', source: 'osm', 'source-layer': 'park', minzoom: 11, paint: { 'line-color': C.ink, 'line-width': z([[11, 0.6], [16, 2.2]]), 'line-opacity': 0.55 } },
      { id: 'pitch', type: 'fill', source: 'osm', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['pitch', 'cemetery', 'school']]], minzoom: 13, paint: { 'fill-color': C.grass, 'fill-opacity': 0.7 } },
      { id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': C.water } },
      { id: 'water-line', type: 'line', source: 'osm', 'source-layer': 'water', minzoom: 10, paint: { 'line-color': C.ink, 'line-width': z([[10, 0.6], [16, 2.2]]), 'line-opacity': 0.6 } },
      { id: 'river', type: 'line', source: 'osm', 'source-layer': 'waterway', filter: ['all', ['in', ['get', 'class'], ['literal', ['river', 'canal', 'stream']]], ['!=', ['get', 'brunnel'], 'tunnel']], paint: { 'line-color': C.water, 'line-width': z([[10, 1], [16, 6]]) } },
      { id: 'building', type: 'fill', source: 'osm', 'source-layer': 'building', minzoom: 16, paint: { 'fill-color': C.building, 'fill-outline-color': C.roadEdge } },

      // roads: soft edge first, then the fill on top
      { id: 'minor-edge', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 13, filter: ['in', ['get', 'class'], ['literal', ['minor', 'service']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.roadEdge, 'line-width': z([[13, 1.5], [17, 12]]) } },
      ...roadEdges(),
      { id: 'minor', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 13, filter: ['in', ['get', 'class'], ['literal', ['minor', 'service']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.road, 'line-width': z([[13, 0.8], [17, 9]]) } },
      { id: 'path', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 16, filter: ['all', ['==', ['get', 'class'], 'path'], ['!=', ['get', 'subclass'], 'footway']], paint: { 'line-color': '#c9a46b', 'line-opacity': 0.7, 'line-width': z([[15, 1], [18, 3]]), 'line-dasharray': [2, 1.5] } },
      ...roadFills(),
      { id: 'highway', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 8, filter: ['in', ['get', 'class'], ['literal', ['trunk', 'motorway']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.highway, 'line-width': z([[8, 0.8], [12, 2.2], [17, 18]]) } },

      // only a few calm labels
      { id: 'water-name', type: 'symbol', source: 'osm', 'source-layer': 'water_name', minzoom: 12, layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 12, 'symbol-placement': 'point' }, paint: { 'text-color': '#2f7fb0', 'text-halo-color': C.halo, 'text-halo-width': 1.5 } },
      { id: 'street-name', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 15, filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary', 'tertiary', 'minor']]], layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 11, 'symbol-placement': 'line' }, paint: { 'text-color': '#7a7660', 'text-halo-color': C.halo, 'text-halo-width': 1.5 } },
      { id: 'park-name', type: 'symbol', source: 'osm', 'source-layer': 'park', minzoom: 14, layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 12, 'text-max-width': 8 }, paint: { 'text-color': '#2f6b2c', 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'place-name', type: 'symbol', source: 'osm', 'source-layer': 'place', minzoom: 13, filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter']]], layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 13, 'text-transform': 'uppercase', 'text-letter-spacing': 0.08 }, paint: { 'text-color': C.label, 'text-halo-color': C.halo, 'text-halo-width': 2, 'text-opacity': 0.75 } }
    ]
  };
}
