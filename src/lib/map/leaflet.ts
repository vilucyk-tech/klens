import type * as Leaflet from "leaflet";

export type LeafletNS = typeof Leaflet;

let pending: Promise<LeafletNS> | null = null;

/** Leaflet touches `window` on import, so it is only ever loaded in the browser. */
export function loadLeaflet(): Promise<LeafletNS> {
  pending ??= import("leaflet").then((m) => (m.default ?? m) as LeafletNS);
  return pending;
}
