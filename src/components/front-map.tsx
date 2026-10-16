import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import europe from "@/data/europe.json";
import {
  arrowsAt,
  centerLine,
  elbe,
  innerBorder,
  labels,
  leine,
  lineTo,
  northLine,
  phases,
  weser,
  weserLine,
  type ArrowKind,
} from "@/data/front";
import { forces } from "@/data/forces";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
  showForces: boolean;
};

const STROKE: Record<ArrowKind, { color: string; dash?: string; weight: number }> = {
  soviet: { color: "#8c3b22", weight: 4 },
  plan: { color: "#8c3b22", dash: "7 8", weight: 2.5 },
  nato: { color: "#1e4a42", dash: "2 7", weight: 3 },
  air: { color: "#1e4a42", dash: "2 6", weight: 2 },
};

export function FrontMap({ activeId, onSelect, showForces }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const forcesRef = useRef(showForces);
  forcesRef.current = showForces;
  const layers = useRef<{ arrows?: any; marker?: any; forces?: any }>({});
  const paintForcesRef = useRef<(L: any) => void>(() => {});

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
        minZoom: 5,
        maxZoom: 13,
        zoomSnap: 0.25,
      });
      map.setView([52.2, 10.4], 6);
      map.invalidateSize();
      map.createPane("forces");
      const forcesPane = map.getPane("forces");
      forcesPane.style.zIndex = "450";
      L.control.zoom({ position: "bottomleft" }).addTo(map);

      L.geoJSON(europe as any, {
        interactive: false,
        style: {
          color: "#2a403c",
          weight: 0.8,
          fillColor: "#d9d0be",
          fillOpacity: 1,
        },
      }).addTo(map);

      const river = {
        color: "#1e4a42",
        weight: 1.25,
        opacity: 0.45,
        interactive: false,
      };
      L.polyline(leine, river).addTo(map);
      L.polyline(weser, river).addTo(map);
      L.polyline(elbe, river).addTo(map);
      L.polyline(innerBorder, {
        color: "#1b2420",
        weight: 1.6,
        opacity: 0.8,
        dashArray: "1 7",
        interactive: false,
      }).addTo(map);

      labels.forEach((m) => {
        const icon = L.divIcon({
          className: "map-pin map-pin-context",
          html: `<span class="map-pin-dot"></span><span class="map-pin-label">${m.name}</span>`,
          iconSize: [120, 28],
          iconAnchor: [6, 8],
        });
        L.marker([m.lat, m.lon], { icon, keyboard: false, interactive: false })
          .addTo(map)
          .bindTooltip(m.note, { direction: "top", offset: [40, -6] });
      });

      phases.forEach((phase, index) => {
        const icon = L.divIcon({
          className: "map-pin map-pin-stop",
          html: `<button type="button" data-stop="${phase.id}" class="map-stop">${index + 1}</button>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        L.marker([phase.lat, phase.lon], { icon, keyboard: true, zIndexOffset: 400 })
          .addTo(map)
          .on("click", () => onSelect(phase.id));
      });

      const marker = L.marker([phases[0].lat, phases[0].lon], {
        icon: L.divIcon({
          className: "map-you",
          html: `<span class="map-you-ring"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
        zIndexOffset: 800,
        interactive: false,
      }).addTo(map);

      layers.current = {
        arrows: L.layerGroup().addTo(map),
        forces: L.layerGroup().addTo(map),
        marker,
      };
      map.on("zoomend", () => paintForcesRef.current(L));
      mapRef.current = map;
      paint(L, activeRef.current);
      paintForcesRef.current(L);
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
      const phase = phases.find((s) => s.id === activeId);
      if (!phase) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) map.setView([phase.lat, phase.lon], phase.zoom);
      else map.flyTo([phase.lat, phase.lon], phase.zoom, { duration: 0.65 });
    })();
    return () => {
      dead = true;
    };
  }, [activeId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead) return;
      paintForcesRef.current(L);
    })();
    return () => {
      dead = true;
    };
  }, [showForces]);

  paintForcesRef.current = (L: any) => {
    const map = mapRef.current;
    const group = layers.current.forces;
    if (!map || !group) return;
    const pane = map.getPane("forces");
    if (pane) pane.style.zIndex = "450";
    group.clearLayers();
    if (!forcesRef.current) return;
    const zoom = map.getZoom();
    forces.forEach((unit) => {
      if (unit.level === "div" && zoom < 9) return;
      const icon = L.divIcon({
        className: "force-icon",
        html: `<span class="force-chip force-${unit.side}${unit.level === "div" ? " is-div" : ""}">${unit.chip}</span>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([unit.lat, unit.lon], {
        pane: "forces",
        icon,
        zIndexOffset: unit.level === "hq" ? 40 : 10,
        keyboard: false,
      })
        .addTo(group)
        .bindPopup(`<strong>${unit.title}</strong><p>${unit.body}</p>`, {
          className: "force-popup",
          maxWidth: 280,
        });
    });
  };

  function paint(L: any, id: string) {
    const map = mapRef.current;
    const group = layers.current.arrows;
    if (!map || !group) return;
    group.clearLayers();
    const index = Math.max(0, phases.findIndex((p) => p.id === id));

    const draw = (points: Array<[number, number]>, kind: ArrowKind) => {
      if (points.length < 2) return;
      const style = STROKE[kind];
      L.polyline(points, {
        color: style.color,
        weight: style.weight,
        opacity: 0.95,
        dashArray: style.dash,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(group);
      if (kind === "plan" || kind === "air") return;
      const tail = points[points.length - 2];
      const tip = points[points.length - 1];
      const deg = bearing(tail, tip);
      const icon = L.divIcon({
        className: "arrow-head",
        html: `<span class="arrow-rot arrow-${kind}" style="transform:rotate(${deg}deg)"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 1.5 13.5 14 8 11 2.5 14Z" fill="currentColor"/></svg></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker(tip, { icon, interactive: false, zIndexOffset: 500 }).addTo(group);
    };

    draw(lineTo(northLine, index), "soviet");
    draw(lineTo(centerLine, index), "soviet");
    draw(lineTo(weserLine, index), "soviet");
    arrowsAt(index).forEach((arrow) => draw(arrow.points, arrow.kind));

    const phase = phases[index];
    layers.current.marker?.setLatLng([phase.lat, phase.lon]);
    host.current?.querySelectorAll<HTMLButtonElement>(".map-stop").forEach((btn) => {
      btn.classList.toggle("is-on", btn.dataset.stop === id);
    });
  }

  return (
    <div ref={host} className="route-map" role="application" aria-label="Карта наступу у ФРН" />
  );
}

function bearing(a: [number, number], b: [number, number]): number {
  const φ1 = (a[0] * Math.PI) / 180;
  const φ2 = (b[0] * Math.PI) / 180;
  const Δλ = ((b[1] - a[1]) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (Math.atan2(y, x) * 180) / Math.PI;
}
