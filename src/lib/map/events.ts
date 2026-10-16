import type { Map as LeafletMap } from "leaflet";
import type { MapEvent } from "@/data/route";
import { esc } from "@/lib/html";
import type { LeafletNS } from "./leaflet";

/**
 * Pins book events (landings, drops, unit actions) as badges with a caption.
 * Click opens the full note; approximate pins are drawn dashed and say so.
 */
export function addEvents(L: LeafletNS, map: LeafletMap, events: MapEvent[]) {
  if (!map.getPane("events")) map.createPane("events").style.zIndex = "620";
  // Captions only when zoomed in enough for them not to pile up.
  const syncCaptions = () =>
    map.getContainer().classList.toggle("is-far", map.getZoom() < 7);
  map.on("zoomend", syncCaptions);
  syncCaptions();
  for (const e of events) {
    const cls = `ev-badge ev-${e.side}${e.approx ? " is-approx" : ""}`;
    L.marker([e.lat, e.lon], {
      pane: "events",
      title: e.name,
      icon: L.divIcon({
        className: "ev-icon",
        html: `<span class="${cls}" aria-hidden="true">${esc(e.glyph)}</span><span class="ev-label">${esc(e.name)}</span>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      }),
    })
      .addTo(map)
      .bindPopup(
        `<strong>${esc(e.name)}</strong><p>${esc(e.note)}</p>${
          e.approx ? '<p class="ev-approx">Місце умовне: книга не дає точки.</p>' : ""
        }`,
        { className: "force-popup", maxWidth: 300, autoPanPaddingTopLeft: [16, 96] },
      );
  }
}
