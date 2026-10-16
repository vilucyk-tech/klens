import { Globe2 } from "lucide-react";
import { THEATRE_BOUNDS } from "@/lib/map/basemap";
import type { MapContext } from "@/lib/map/use-leaflet-map";

/** Zooms out to the whole European theatre, from the Atlantic to the Volga. */
export function MapOverviewButton({ ctx }: { ctx: MapContext | null }) {
  return (
    <button
      type="button"
      className="map-overview"
      disabled={!ctx}
      onClick={() => {
        if (!ctx) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) ctx.map.fitBounds(THEATRE_BOUNDS);
        else ctx.map.flyToBounds(THEATRE_BOUNDS, { duration: 0.8 });
      }}
    >
      <Globe2 aria-hidden />
      Уся Європа
    </button>
  );
}
