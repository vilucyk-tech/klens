import { useEffect, useRef } from "react";
import type { LayerGroup, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  arrowsAt,
  centerLine,
  elbe,
  events,
  innerBorder,
  labels,
  leine,
  lineTo,
  northLine,
  phaseIndex,
  phases,
  weser,
  weserLine,
  type ArrowKind,
} from "@/data/front";
import { forces } from "@/data/forces";
import { esc } from "@/lib/html";
import { THEATRE_BOUNDS } from "@/lib/map/basemap";
import type { LeafletNS } from "@/lib/map/leaflet";
import { addEvents } from "@/lib/map/events";
import { useLeafletMap } from "@/lib/map/use-leaflet-map";
import { MapOverviewButton } from "@/components/map-overview-button";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
  showForces: boolean;
};

type LatLngs = Array<[number, number]>;

const WEIGHT: Record<ArrowKind, { weight: number; dash?: string }> = {
  soviet: { weight: 4 },
  plan: { weight: 2.5, dash: "7 8" },
  nato: { weight: 3, dash: "2 7" },
  air: { weight: 2, dash: "2 6" },
};

export function FrontMap({ activeId, onSelect, showForces }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const layers = useRef<{ arrows?: LayerGroup; forces?: LayerGroup; you?: Marker }>({});

  const ctx = useLeafletMap(host, {
    minZoom: 3,
    maxZoom: 13,
    maxBounds: THEATRE_BOUNDS,
    maxBoundsViscosity: 0.8,
    center: [52.2, 10.4],
    zoom: 6,
    onInit: ({ L, map }) => {
      map.createPane("forces").style.zIndex = "450";

      const river = { className: "ln-river", interactive: false };
      L.polyline(leine, river).addTo(map);
      L.polyline(weser, river).addTo(map);
      L.polyline(elbe, river).addTo(map);
      L.polyline(innerBorder, { className: "ln-border", interactive: false }).addTo(map);

      labels.forEach((m) => {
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

      phases.forEach((phase, index) => {
        L.marker([phase.lat, phase.lon], {
          title: phase.name,
          zIndexOffset: 400,
          icon: L.divIcon({
            className: "map-pin map-pin-stop",
            html: `<span data-stop="${esc(phase.id)}" class="map-stop">${index + 1}</span>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          }),
        })
          .addTo(map)
          .on("click", () => onSelectRef.current(phase.id));
      });

      layers.current = {
        arrows: L.layerGroup().addTo(map),
        forces: L.layerGroup().addTo(map),
        you: L.marker([phases[0].lat, phases[0].lon], {
          icon: L.divIcon({
            className: "map-you",
            html: `<span class="map-you-ring"></span>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
          zIndexOffset: 800,
          interactive: false,
          keyboard: false,
        }).addTo(map),
      };
    },
  });

  // Phase: redraw arrows, move the marker, fly to the phase.
  useEffect(() => {
    if (!ctx) return;
    const { L, map } = ctx;
    const index = phaseIndex(activeId);
    const phase = phases[index];
    paintArrows(L, layers.current.arrows, index);
    layers.current.you?.setLatLng([phase.lat, phase.lon]);
    host.current?.querySelectorAll<HTMLElement>(".map-stop").forEach((el) => {
      el.classList.toggle("is-on", el.dataset.stop === activeId);
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) map.setView([phase.lat, phase.lon], phase.zoom);
    else map.flyTo([phase.lat, phase.lon], phase.zoom, { duration: 0.65 });
  }, [ctx, activeId]);

  // Order of battle: depends on the toggle and, for divisions, on zoom.
  useEffect(() => {
    if (!ctx) return;
    const { L, map } = ctx;
    const paint = () => paintForces(L, map.getZoom(), layers.current.forces, showForces);
    paint();
    map.on("zoomend", paint);
    return () => {
      map.off("zoomend", paint);
    };
  }, [ctx, showForces]);

  return (
    <>
      <div ref={host} className="route-map" role="application" aria-label="Карта наступу у ФРН" />
      <MapOverviewButton ctx={ctx} />
    </>
  );
}

function paintArrows(L: LeafletNS, group: LayerGroup | undefined, index: number) {
  if (!group) return;
  group.clearLayers();

  const draw = (points: LatLngs, kind: ArrowKind) => {
    if (points.length < 2) return;
    const { weight, dash } = WEIGHT[kind];
    L.polyline(points, {
      className: `ln-${kind}`,
      weight,
      dashArray: dash,
      lineCap: "round",
      lineJoin: "round",
      interactive: false,
    }).addTo(group);
    if (kind === "plan" || kind === "air") return;
    const deg = bearing(points[points.length - 2], points[points.length - 1]);
    L.marker(points[points.length - 1], {
      interactive: false,
      keyboard: false,
      zIndexOffset: 500,
      icon: L.divIcon({
        className: "arrow-head",
        html: `<span class="arrow-rot arrow-${kind}" style="transform:rotate(${deg}deg)"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 1.5 13.5 14 8 11 2.5 14Z" fill="currentColor"/></svg></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    }).addTo(group);
  };

  draw(lineTo(northLine, index), "soviet");
  draw(lineTo(centerLine, index), "soviet");
  draw(lineTo(weserLine, index), "soviet");
  arrowsAt(index).forEach((arrow) => draw(arrow.points, arrow.kind));
}

function paintForces(L: LeafletNS, zoom: number, group: LayerGroup | undefined, show: boolean) {
  if (!group) return;
  group.clearLayers();
  // At theatre scale every chip lands on the same few pixels of Germany.
  if (!show || zoom < 5) return;
  forces.forEach((unit) => {
    if (unit.level === "div" && zoom < 9) return;
    L.marker([unit.lat, unit.lon], {
      pane: "forces",
      zIndexOffset: unit.level === "hq" ? 40 : 10,
      keyboard: false,
      icon: L.divIcon({
        className: "force-icon",
        html: `<span class="force-chip force-${unit.side}${unit.level === "div" ? " is-div" : ""}">${esc(unit.chip)}</span>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      }),
    })
      .addTo(group)
      .bindPopup(`<strong>${esc(unit.title)}</strong><p>${esc(unit.body)}</p>`, {
        className: "force-popup",
        maxWidth: 280,
        autoPanPaddingTopLeft: [16, 96],
      });
  });
}

/** Initial great-circle bearing a → b, degrees clockwise from north. */
function bearing(a: [number, number], b: [number, number]): number {
  const φ1 = (a[0] * Math.PI) / 180;
  const φ2 = (b[0] * Math.PI) / 180;
  const Δλ = ((b[1] - a[1]) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (Math.atan2(y, x) * 180) / Math.PI;
}
