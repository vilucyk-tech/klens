import type { Feature, FeatureCollection, GeoJsonObject, MultiPolygon, Polygon } from "geojson";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import { esc } from "@/lib/html";
import type { LeafletNS } from "./leaflet";

export type Bloc = "nato" | "pact" | "ussr" | "neutral" | "other";

type StateProps = {
  id: string;
  bloc: Bloc;
  name: string;
  /** [lat, lon] inside the largest part. */
  label: [number, number];
  /** Area of the largest part, km². Drives label visibility by zoom. */
  area: number;
};

type Theatre = {
  bbox: [number, number, number, number];
  states: FeatureCollection<Polygon | MultiPolygon, StateProps>;
  rivers: GeoJsonObject;
  lakes: GeoJsonObject;
  urban: GeoJsonObject;
  shelf: GeoJsonObject;
  deep: GeoJsonObject;
};

/** Theatre bounds as [[south, west], [north, east]]. */
export const THEATRE_BOUNDS: [[number, number], [number, number]] = [
  [33, -34],
  [72.5, 52],
];

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY as string | undefined;

/**
 * Dark Matter raster tiles, without labels: the app draws its own 1989 names on
 * top, so modern ones ("Germany", "Ukraine") would contradict the overlay.
 * MapTiler is used when a key is configured, CARTO's keyless tiles otherwise.
 */
const TILES = MAPTILER_KEY
  ? {
      url: `https://api.maptiler.com/maps/dataviz-dark/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
      attribution:
        '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">© MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>',
      subdomains: [] as string[],
    }
  : {
      url: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
      attribution:
        '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a>',
      subdomains: ["a", "b", "c", "d"],
    };

/** Minimum km² of a state's main part for its name to show at a zoom level. */
function labelThreshold(zoom: number): number {
  if (zoom < 4) return 150_000;
  if (zoom < 5) return 60_000;
  if (zoom < 6) return 20_000;
  if (zoom < 7) return 4_000;
  return 300;
}

/**
 * Adds the Dark Matter tiles plus the 1989 overlay: bloc-tinted states, the
 * FRG/GDR split, shelf depths, rivers, lakes and urban areas. The vector
 * layers are drawn even if tiles fail to load, so the map never goes blank.
 * Colours live in CSS (`.bm-*` classes), not here.
 */
export async function addBasemap(L: LeafletNS, map: LeafletMap): Promise<void> {
  const theatre = (await import("@/data/geo/theatre.json")).default as unknown as Theatre;

  map.createPane("theatre").style.zIndex = "250";
  map.createPane("theatre-labels").style.zIndex = "390";
  map.getPane("theatre")!.style.pointerEvents = "none";
  map.getPane("theatre-labels")!.style.pointerEvents = "none";

  L.tileLayer(TILES.url, {
    attribution: TILES.attribution,
    subdomains: TILES.subdomains.length ? TILES.subdomains : "abc",
    maxZoom: 19,
    detectRetina: false,
    className: "bm-tiles",
  }).addTo(map);

  const vector = (data: GeoJsonObject, className: string) =>
    L.geoJSON(data, { pane: "theatre", interactive: false, style: { className } }).addTo(map);

  vector(theatre.shelf, "bm-shelf");
  vector(theatre.deep, "bm-deep");
  L.geoJSON(theatre.states, {
    pane: "theatre",
    interactive: false,
    style: (f) => ({ className: `bm-state bm-${(f as Feature<Polygon, StateProps>).properties.bloc}` }),
  }).addTo(map);
  vector(theatre.urban, "bm-urban");
  vector(theatre.lakes, "bm-lake");
  vector(theatre.rivers, "bm-river");

  const labels = L.layerGroup().addTo(map);
  const paintLabels = () => paintStateLabels(L, map, labels, theatre.states.features);
  map.on("zoomend", paintLabels);
  paintLabels();
}

function paintStateLabels(
  L: LeafletNS,
  map: LeafletMap,
  group: LayerGroup,
  states: Array<Feature<Polygon | MultiPolygon, StateProps>>,
) {
  group.clearLayers();
  const zoom = map.getZoom();
  const min = labelThreshold(zoom);
  for (const { properties: s } of states) {
    if (s.area < min || s.bloc === "other") continue;
    const size = s.area > 1_000_000 ? "is-xl" : s.area > 150_000 ? "is-lg" : "";
    L.marker(s.label, {
      pane: "theatre-labels",
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: "bm-label-icon",
        html: `<span class="bm-label bm-label-${s.bloc} ${size}">${esc(s.name)}</span>`,
        iconSize: [0, 0],
      }),
    }).addTo(group);
  }
}
