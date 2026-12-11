# Map — театр 1989

## Basemap

Implemented in `src/lib/map/basemap.ts`.

1. **Raster, dark, no labels.** The app draws 1989 names itself; modern labels
   contradict the overlay.
2. Prefer MapTiler `dataviz-dark` when `VITE_MAPTILER_KEY` is set.
3. Fallback: Esri World Dark Gray Base (keyless).
4. **Do not** use CARTO `dark_nolabels` — unknown origins get “API KEY REQUIRED”
   watermark tiles.

Tiles may fail; vector layers must still render so the map never goes blank.

## Theatre overlay

Data: `src/data/geo/theatre.json` (built by `tools/basemap/`).

- States regrouped into blocs: `nato` | `pact` | `ussr` | `neutral` | `other`.
- FRG/GDR split along the inner border; West Berlin cut out.
- Shelf / deep water, rivers, lakes, urban — supporting massing, not decoration.
- Fills and strokes only via CSS `.bm-*` (see `src/styles.css`). Do not hardcode
  bloc colours in TypeScript.

`THEATRE_BOUNDS` ≈ whole European theatre; overview control should respect it.

## Labels

- State names from overlay props; visibility by zoom × area (`labelThreshold`).
- Class variants `.bm-label-nato` / `-pact` / `-ussr` for light tint shifts.
- Never paste modern political tile labels on top as a “fix”.

## Events (book beats)

`addEvents` in `src/lib/map/events.ts`.

- Badge + caption; captions hide when zoomed out (`.is-far`).
- Side colour via `.ev-{side}`.
- `approx: true` → dashed badge + popup line
  «Місце умовне: книга не дає точки.»
- Popups: `force-popup` class, `autoPanPaddingTopLeft` clears the legend.

## Forces (ORBAT)

`src/data/forces.ts` + map chips.

- Compact chip text (`ГСВГ`, `11 гв. тд`); `is-div` for division scale.
- Side classes: gsfg / echelon / nato / french (and CSS mirrors).
- Summary string under the toggle states maneuver-division counts, not brigades.

## Movement graphics

Front campaign arrows/kinds (`soviet` | `plan` | `nato` | `air`) and track
polylines for Iceland: **read as staff markings**, not arcade trails. Keep
stroke weights and swatches aligned with the existing legend (пройшли / план /
удар НАТО).

## Legend

Lives **on the map**, not in the journal. Include:

- Route / plan / watch swatches when relevant
- `EventLegend`, `BlocLegend`
- Optional «Сили 1989» toggle

New layers need a legend entry the same day they ship.

## Regeneration

If borders or shelf data change, regenerate through `tools/basemap` rather than
hand-editing megabytes of GeoJSON in a feature PR when a rebuild script exists.
