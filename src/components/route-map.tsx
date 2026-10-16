import { useEffect, useRef } from "react";
import type { GeoJsonObject } from "geojson";
import type { Marker, Polyline } from "leaflet";
import "leaflet/dist/leaflet.css";
import { contextMarkers, events, observation, stops, track } from "@/data/route";
import { esc } from "@/lib/html";
import { THEATRE_BOUNDS } from "@/lib/map/basemap";
import { addEvents } from "@/lib/map/events";
import { useLeafletMap } from "@/lib/map/use-leaflet-map";
import { MapOverviewButton } from "@/components/map-overview-button";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

const walked = track.map((p) => [p.lat, p.lon] as [number, number]);

export function RouteMap({ activeId, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const layers = useRef<{ active?: Polyline; you?: Marker }>({});
  const framed = useRef(false);

  const ctx = useLeafletMap(host, {
    minZoom: 3,
    maxZoom: 12,
    maxBounds: THEATRE_BOUNDS,
    maxBoundsViscosity: 0.8,
    center: [64.7, -22.05],
    zoom: 7,
    onInit: ({ L, map }) => {
      // Detailed coastline over the 1:50m basemap; loaded on demand (≈125 KB).
      void import("@/data/iceland.json").then(({ default: iceland }) => {
        L.geoJSON(iceland as unknown as GeoJsonObject, {
          pane: "theatre",
          interactive: false,
          style: { className: "bm-state bm-nato bm-detail" },
        }).addTo(map);
      });

      L.polyline(walked, {
        className: "ln-track",
        weight: 3,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(map);

      L.polyline(
        observation.map((p) => [p.lat, p.lon] as [number, number]),
        { className: "ln-nato", weight: 2, dashArray: "6 8", interactive: false },
      ).addTo(map);

      contextMarkers.forEach((m) => {
        L.marker([m.lat, m.lon], {
          keyboard: false,
          icon: L.divIcon({
            className: "map-pin map-pin-context",
            html: `<span class="map-pin-dot"></span><span class="map-pin-label">${esc(m.name)}</span>`,
            iconSize: [120, 28],
            iconAnchor: [6, 8],
          }),
        })
          .addTo(map)
          .bindTooltip(esc(m.note), { direction: "top", offset: [40, -6] });
      });

      addEvents(L, map, events);

      stops.forEach((stop, index) => {
        L.marker([stop.lat, stop.lon], {
          title: stop.name,
          icon: L.divIcon({
            className: "map-pin map-pin-stop",
            html: `<span data-stop="${esc(stop.id)}" class="map-stop">${index + 1}</span>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          }),
        })
          .addTo(map)
          .on("click", () => onSelectRef.current(stop.id));
      });

      layers.current.you = L.marker(walked[0], {
        icon: L.divIcon({
          className: "map-you",
          html: `<span class="map-you-ring"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
        zIndexOffset: 800,
        interactive: false,
        keyboard: false,
      }).addTo(map);

      // Extra top padding keeps the northern pins clear of the legend.
      map.fitBounds(L.latLngBounds(walked), {
        paddingTopLeft: [28, 84],
        paddingBottomRight: [28, 28],
      });
    },
  });

  useEffect(() => {
    if (!ctx) return;
    const { L, map } = ctx;
    const idx = track.findIndex((p) => p.stop === activeId);
    const slice = idx >= 0 ? walked.slice(0, idx + 1) : walked;
    layers.current.active?.remove();
    layers.current.active = L.polyline(slice, {
      className: "ln-track-done",
      weight: 5.5,
      interactive: false,
    }).addTo(map);
    layers.current.you?.setLatLng(slice[slice.length - 1]);
    host.current?.querySelectorAll<HTMLElement>(".map-stop").forEach((el) => {
      el.classList.toggle("is-on", el.dataset.stop === activeId);
    });
    // The first paint keeps the fitBounds framing of the whole route.
    if (!framed.current) {
      framed.current = true;
      return;
    }
    const stop = stops.find((s) => s.id === activeId);
    if (stop) map.panTo([stop.lat, stop.lon], { animate: true, duration: 0.6 });
  }, [ctx, activeId]);

  return (
    <>
      <div ref={host} className="route-map" role="application" aria-label="Карта маршруту Ісландією" />
      <MapOverviewButton ctx={ctx} />
    </>
  );
}
