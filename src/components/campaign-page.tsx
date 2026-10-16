import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, type LucideIcon } from "lucide-react";
import { CampaignNav, type Campaign } from "@/components/campaign-nav";

export type JournalEntry = {
  id: string;
  name: string;
  phase: string;
  place: string;
  party: string;
  body: string;
};

type Props = {
  campaign: Campaign;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  meta: string;
  entries: JournalEntry[];
  playback: {
    index: number;
    playing: boolean;
    go: (i: number) => void;
    toggle: () => void;
  };
  playLabel: string;
  stepNoun: { prev: string; next: string };
  map: ReactNode;
  legend: ReactNode;
  note: string;
};

/** Shared layout for a campaign: map with legend on one side, journal on the other. */
export function CampaignPage({
  campaign,
  icon: Icon,
  eyebrow,
  title,
  meta,
  entries,
  playback,
  playLabel,
  stepNoun,
  map,
  legend,
  note,
}: Props) {
  const { index, playing, go, toggle } = playback;
  const entry = entries[index];
  const last = entries.length - 1;

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">
            <Icon aria-hidden className="eyebrow-icon" />
            {eyebrow}
          </p>
          <h1>{title}</h1>
          <CampaignNav current={campaign} />
        </div>
        <p className="top-meta">{meta}</p>
      </header>

      <div className="stage">
        <section className="map-pane" aria-label="Карта">
          {map}
          <div className="map-legend">{legend}</div>
        </section>

        <aside className="journal">
          <div className="journal-nav">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label={stepNoun.prev}
            >
              <ChevronLeft />
            </button>
            <button type="button" className="play" onClick={toggle}>
              {playing ? <Pause /> : <Play />}
              {playing ? "Пауза" : playLabel}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={index === last}
              aria-label={stepNoun.next}
            >
              <ChevronRight />
            </button>
          </div>

          <p className="phase">{entry.phase}</p>
          <h2>
            <span className="num">{index + 1}</span>
            {entry.name}
          </h2>
          <p className="place">{entry.place}</p>
          <p className="party">{entry.party}</p>
          <p className="body">{entry.body}</p>

          <ol className="stop-list">
            {entries.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={i === index ? "is-on" : undefined}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                >
                  <span>{i + 1}</span>
                  {item.name}
                </button>
              </li>
            ))}
          </ol>

          <p className="note">{note}</p>
        </aside>
      </div>
    </main>
  );
}

/** Legend entry for the book-event badges (landings, drops, unit actions). */
export function EventLegend() {
  return (
    <span>
      <i className="swatch swatch-event" /> події з книги
    </span>
  );
}

/** Legend entries common to both campaigns: the 1989 blocs on the basemap. */
export function BlocLegend() {
  return (
    <>
      <span>
        <i className="swatch swatch-bloc bm-nato" /> НАТО
      </span>
      <span>
        <i className="swatch swatch-bloc bm-pact" /> ОВД
      </span>
      <span>
        <i className="swatch swatch-bloc bm-ussr" /> СРСР
      </span>
      <span>
        <i className="swatch swatch-bloc bm-neutral" /> нейтральні
      </span>
    </>
  );
}
