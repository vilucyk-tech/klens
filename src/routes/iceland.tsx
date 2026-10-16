import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Radio,
} from "lucide-react";
import { CampaignNav } from "@/components/campaign-nav";
import { RouteMap } from "@/components/route-map";
import { stops, trackKm } from "@/data/route";

export const Route = createFileRoute("/iceland")({ component: Home });

function Home() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stop = stops[index];
  const km = Math.round(trackKm());

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((n) => {
        if (n >= stops.length - 1) {
          setPlaying(false);
          return n;
        }
        return n + 1;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">
            <Radio aria-hidden className="eyebrow-icon" />
            позивний «Іщейка»
          </p>
          <h1>Маршрут Едвардса</h1>
          <CampaignNav current="iceland" />
        </div>
        <p className="top-meta">
          {stops.length} точок · близько {km} км пішки й шосе 41
        </p>
      </header>

      <div className="stage">
        <section className="map-pane" aria-label="Карта">
          <RouteMap activeId={stop.id} onSelect={(id) => {
            const next = stops.findIndex((s) => s.id === id);
            if (next >= 0) {
              setPlaying(false);
              setIndex(next);
            }
          }} />
          <div className="map-legend">
            <span><i className="swatch swatch-route" /> шлях групи</span>
            <span><i className="swatch swatch-watch" /> погляд на гавань</span>
            <span><i className="swatch swatch-context" /> не їхній маршрут</span>
          </div>
        </section>

        <aside className="journal">
          <div className="journal-nav">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex((n) => Math.max(0, n - 1));
              }}
              disabled={index === 0}
              aria-label="Попередня точка"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="play"
              onClick={() => {
                if (index >= stops.length - 1) setIndex(0);
                setPlaying((v) => !v);
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Пауза" : "Пройти шлях"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex((n) => Math.min(stops.length - 1, n + 1));
              }}
              disabled={index === stops.length - 1}
              aria-label="Наступна точка"
            >
              <ChevronRight />
            </button>
          </div>

          <p className="phase">{stop.phase}</p>
          <h2>
            <span className="num">{index + 1}</span>
            {stop.name}
          </h2>
          <p className="place">{stop.place}</p>
          <p className="party">{stop.party}</p>
          <p className="body">{stop.body}</p>

          <ol className="stop-list">
            {stops.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={i === index ? "is-on" : undefined}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                >
                  <span>{i + 1}</span>
                  {item.name}
                </button>
              </li>
            ))}
          </ol>

          <p className="note">
            Імена й порядок — з роману: Кефлавік, шосе 41, Хабнарф’єрдур, висота 152,
            Графархольт і Артун, висота 482, ферма Вігдіс, Глімсбреккур, Скулафосс,
            Рейдарватх, Хваммсф’єрдур, висота 578, Будхардалюр, висота 1064,
            Стіккісгоульмур. Від Рейдарватха до фьорду книга майже не називає сіл —
            лінія там іде за напрямком, який вони доповідають по рації.
          </p>
        </aside>
      </div>
    </main>
  );
}
