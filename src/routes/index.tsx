import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Swords } from "lucide-react";
import { BlocLegend, CampaignPage, EventLegend } from "@/components/campaign-page";
import { FrontMap } from "@/components/front-map";
import { frontNote, phases } from "@/data/front";
import { usePlayback } from "@/lib/use-playback";

export const Route = createFileRoute("/")({
  component: FrontPage,
  head: () => ({
    meta: [
      { title: "Наступ у ФРН — Червоний шторм" },
      {
        name: "description",
        content:
          "Наступ Радянської армії у ФРН за романом «Червоний шторм піднімається»: Гамбург, Холле, Альфельд, Лайне, Везер.",
      },
    ],
  }),
});

const entries = phases.map((p) => ({ ...p, party: p.forces }));

function FrontPage() {
  const playback = usePlayback(phases.length, 3400);
  const [showForces, setShowForces] = useState(true);

  return (
    <CampaignPage
      campaign="front"
      icon={Swords}
      eyebrow="Західний фронт"
      title="Наступ у ФРН"
      meta={`${phases.length} кроків · від кордону до Лайне, не до Рейну`}
      entries={entries}
      playback={playback}
      playLabel="Пройти наступ"
      stepNoun={{ prev: "Попередній крок", next: "Наступний крок" }}
      note={frontNote}
      map={
        <FrontMap
          activeId={phases[playback.index].id}
          showForces={showForces}
          onSelect={(id) => playback.go(phases.findIndex((s) => s.id === id))}
        />
      }
      legend={
        <>
          <span>
            <i className="swatch swatch-route" /> пройшли
          </span>
          <span>
            <i className="swatch swatch-plan" /> план
          </span>
          <span>
            <i className="swatch swatch-watch" /> удар НАТО
          </span>
          <EventLegend />
          <BlocLegend />
          <button
            type="button"
            className={showForces ? "legend-toggle is-on" : "legend-toggle"}
            aria-pressed={showForces}
            onClick={() => setShowForces((v) => !v)}
          >
            Сили 1989
          </button>
        </>
      }
    />
  );
}
