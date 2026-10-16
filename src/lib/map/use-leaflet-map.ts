import { useEffect, useRef, useState, type RefObject } from "react";
import type { Map as LeafletMap, MapOptions } from "leaflet";
import { loadLeaflet, type LeafletNS } from "./leaflet";
import { addBasemap } from "./basemap";

export type MapContext = { L: LeafletNS; map: LeafletMap };

type Options = MapOptions & {
  /** Runs once, after the basemap is in place. */
  onInit?: (ctx: MapContext) => void;
};

/**
 * Creates a Leaflet map with the theatre basemap in `host`. Returns null until
 * Leaflet and the basemap have loaded, so effects keyed on the context run
 * exactly once the map exists instead of racing the async init.
 */
export function useLeafletMap(
  host: RefObject<HTMLDivElement | null>,
  options: Options,
): MapContext | null {
  const [ctx, setCtx] = useState<MapContext | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;

    (async () => {
      const L = await loadLeaflet();
      if (cancelled || !host.current) return;
      const { onInit, ...mapOptions } = optionsRef.current;
      map = L.map(host.current, {
        zoomControl: false,
        attributionControl: false,
        zoomSnap: 0.25,
        ...mapOptions,
      });
      L.control.zoom({ position: "bottomleft" }).addTo(map);
      L.control.attribution({ position: "bottomright", prefix: false }).addTo(map);
      await addBasemap(L, map);
      if (cancelled) return;
      onInit?.({ L, map });
      setCtx({ L, map });
    })();

    return () => {
      cancelled = true;
      map?.remove();
      setCtx(null);
    };
  }, [host]);

  return ctx;
}
