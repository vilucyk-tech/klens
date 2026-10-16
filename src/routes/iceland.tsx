import { createFileRoute } from "@tanstack/react-router";
import { Radio } from "lucide-react";
import { BlocLegend, CampaignPage, EventLegend } from "@/components/campaign-page";
import { RouteMap } from "@/components/route-map";
import { routeNote, stops, trackKm } from "@/data/route";
import { usePlayback } from "@/lib/use-playback";

export const Route = createFileRoute("/iceland")({
  component: IcelandPage,
  head: () => ({
    meta: [{ title: "Маршрут Едвардса — Червоний шторм" }],
  }),
});

const km = Math.round(trackKm());

function IcelandPage() {
  const playback = usePlayback(stops.length, 2800);

  return (
    <CampaignPage
      campaign="iceland"
      icon={Radio}
      eyebrow="позивний «Іщейка»"
      title="Маршрут Едвардса"
      meta={`${stops.length} точок · близько ${km} км пішки й шосе 41`}
      entries={stops}
      playback={playback}
      playLabel="Пройти шлях"
      stepNoun={{ prev: "Попередня точка", next: "Наступна точка" }}
      note={routeNote}
      map={
        <RouteMap
          activeId={stops[playback.index].id}
          onSelect={(id) => playback.go(stops.findIndex((s) => s.id === id))}
        />
      }
      legend={
        <>
          <span>
            <i className="swatch swatch-route" /> шлях групи
          </span>
          <span>
            <i className="swatch swatch-watch" /> погляд на гавань
          </span>
          <EventLegend />
          <BlocLegend />
        </>
      }
    />
  );
}
