import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Swords } from "lucide-react";
import { CampaignNav } from "@/components/campaign-nav";
import { FrontMap } from "@/components/front-map";
import { forceSummary } from "@/data/forces";
import { phases } from "@/data/front";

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

function FrontPage() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showForces, setShowForces] = useState(true);
  const phase = phases[index];

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((n) => {
        if (n >= phases.length - 1) {
          setPlaying(false);
          return n;
        }
        return n + 1;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">
            <Swords aria-hidden className="eyebrow-icon" />
            Західний фронт
          </p>
          <h1>Наступ у ФРН</h1>
          <CampaignNav current="front" />
        </div>
        <p className="top-meta">
          {phases.length} кроків · від кордону до Лайне, не до Рейну
        </p>
      </header>

      <div className="stage">
        <section className="map-pane" aria-label="Карта">
          <FrontMap
            activeId={phase.id}
            showForces={showForces}
            onSelect={(id) => {
              const next = phases.findIndex((s) => s.id === id);
              if (next >= 0) {
                setPlaying(false);
                setIndex(next);
              }
            }}
          />
          <div className="map-legend">
            <span>
              <i className="swatch swatch-route" /> пройшли
            </span>
            <span>
              <i className="swatch swatch-plan" /> план, не взяли
            </span>
            <span>
              <i className="swatch swatch-watch" /> НАТО
            </span>
            <span>
              <i className="swatch swatch-context" /> кордон і річки
            </span>
            <button
              type="button"
              className={showForces ? "legend-toggle is-on" : "legend-toggle"}
              aria-pressed={showForces}
              onClick={() => setShowForces((v) => !v)}
            >
              Сили 1989
            </button>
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
              aria-label="Попередній крок"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="play"
              onClick={() => {
                if (index >= phases.length - 1) setIndex(0);
                setPlaying((v) => !v);
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Пауза" : "Пройти наступ"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex((n) => Math.min(phases.length - 1, n + 1));
              }}
              disabled={index === phases.length - 1}
              aria-label="Наступний крок"
            >
              <ChevronRight />
            </button>
          </div>

          <p className="phase">{phase.phase}</p>
          <h2>
            <span className="num">{index + 1}</span>
            {phase.name}
          </h2>
          <p className="place">{phase.place}</p>
          <p className="party">{phase.forces}</p>
          <p className="body">{phase.body}</p>

          <ol className="stop-list">
            {phases.map((item, i) => (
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
            Вісь Восьмої гвардійської зібрана з міст, які називає книга: Холле,
            Бад-Зальцдетфурт, Хакенштедт, Сакк, Альфельд, Хамельн, Рюле, Гронау,
            Брюгген. Кордон поставлено за фразою «тридцять кілометрів» — село на
            самій межі текст не називає. Місце, де спис став на вісімнадцятому
            кілометрі до Хамельна, теж безіменне: точка лежить на дорозі за цією
            відстанню. Рейн, Рур і Ла-Манш у романі лишаються планом. Кнопка
            «Сили 1989» кладе штат ГСВГ з німецької вікіпедії: п’ять армій,
            19 дивізій. {forceSummary}. Дев’ять дивізій Прикарпатського й
            Київського округів стоять колоною в Польщі — їхні гарнізони були
            в Україні, на цю карту не влазять. Дивізії з’являються, коли
            наблизити карту майже до гарнізону; армії й корпуси видно одразу.
            Натисніть мітку.
          </p>
        </aside>
      </div>
    </main>
  );
}
