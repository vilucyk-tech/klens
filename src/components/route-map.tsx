import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import iceland from "@/data/iceland.json";
import {
  contextMarkers,
  observation,
  stops,
  track,
  type Stop,
} from "@/data/route";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function RouteMap({ activeId, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const layers = useRef<{
    active?: any;
    marker?: any;
  }>({});

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let map: any;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !host.current) return;

      map = L.map(host.current, {
        zoomControl: false,
        attributionControl: false,
        minZoom: 6,
        maxZoom: 12,
        zoomSnap: 0.25,
      });
      map.setView([64.7, -22.05], 7);
      L.control.zoom({ position: "bottomleft" }).addTo(map);

      L.geoJSON(iceland as any, {
        interactive: false,
        style: {
          color: "#2a403c",
          weight: 1.25,
          fillColor: "#d9d0be",
          fillOpacity: 1,
        },
      }).addTo(map);

      const walked = track.map((p) => [p.lat, p.lon] as [number, number]);
      L.polyline(walked, {
        color: "#8c3b22",
        weight: 3,
        opacity: 0.9,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);

      L.polyline(
        observation.map((p) => [p.lat, p.lon]),
        {
          color: "#1e4a42",
          weight: 2,
          opacity: 0.8,
          dashArray: "6 8",
        },
      ).addTo(map);

      contextMarkers.forEach((m) => {
        const icon = L.divIcon({
          className: "map-pin map-pin-context",
          html: `<span class="map-pin-dot"></span><span class="map-pin-label">${m.name}</span>`,
          iconSize: [120, 28],
          iconAnchor: [6, 8],
        });
        L.marker([m.lat, m.lon], { icon, keyboard: false })
          .addTo(map)
          .bindTooltip(m.note, { direction: "top", offset: [40, -6] });
      });

      const stopLayer = L.layerGroup().addTo(map);
      stops.forEach((stop, index) => {
        const icon = L.divIcon({
          className: "map-pin map-pin-stop",
          html: `<button type="button" data-stop="${stop.id}" class="map-stop">${index + 1}</button>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        L.marker([stop.lat, stop.lon], { icon, keyboard: true })
          .addTo(stopLayer)
          .on("click", () => onSelect(stop.id));
      });

      const marker = L.marker(walked[0], {
        icon: L.divIcon({
          className: "map-you",
          html: `<span class="map-you-ring"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
        zIndexOffset: 800,
        interactive: false,
      }).addTo(map);

      layers.current = { marker };
      mapRef.current = map;
      map.fitBounds(L.latLngBounds(walked), { padding: [28, 28] });
      paint(L, activeRef.current);
    })();

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
    // Init once. Selection updates go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead) return;
      paint(L, activeId);
      const stop = stops.find((s) => s.id === activeId);
      if (stop) map.panTo([stop.lat, stop.lon], { animate: true, duration: 0.6 });
    })();
    return () => {
      dead = true;
    };
  }, [activeId]);

  function paint(L: any, id: string) {
    const map = mapRef.current;
    if (!map) return;
    layers.current.active?.remove();
    const idx = track.findIndex((p) => p.stop === id);
    const slice = (idx >= 0 ? track.slice(0, idx + 1) : track).map(
      (p) => [p.lat, p.lon] as [number, number],
    );
    layers.current.active = L.polyline(slice, {
      color: "#5c2416",
      weight: 5.5,
      opacity: 0.95,
    }).addTo(map);
    const last = slice[slice.length - 1];
    layers.current.marker?.setLatLng(last);
    host.current?.querySelectorAll<HTMLButtonElement>(".map-stop").forEach((btn) => {
      btn.classList.toggle("is-on", btn.dataset.stop === id);
    });
  }

  return <div ref={host} className="route-map" role="application" aria-label="Карта маршруту Ісландією" />;
}

export function stopById(id: string): Stop {
  return stops.find((s) => s.id === id) ?? stops[0];
}
