---
name: clancy-style
description: >
  Visual, map, and narrative language of klens — Tom Clancy / Cold War
  techno-thriller style. Use whenever you edit or extend campaign maps,
  journals, forces, book events, basemap overlays, dark theatre UI, or
  Ukrainian military copy in this app. Triggers on "Clancy", "Кленсі",
  "стиль кленсі", "campaign", "journal", "theatre", "1989", "ГСВГ",
  "Fulda", "Iceland map", "Dark Matter", "order of battle".
metadata:
  short-description: "Klens Clancy style: dark theatre maps, 1989 blocs, precise journal"
user-invocable: true
---

# Стиль Кленсі (klens)

This is the **product voice and look** of `klens`: a dark, precise Cold War
campaign viewer in the spirit of Tom Clancy techno-thrillers — not a generic
dashboard, not a fantasy war game, not neon cyberpunk.

**Read `references/` for depth:**
- `references/voice.md` — Ukrainian copy, honesty about book vs 1989 TOE.
- `references/map.md` — basemap, blocs, pins, arrows, legend rules.

Pair with **`design-ui`** for general anti-slop and component craft. When they
conflict on palette/type, **this skill wins** inside klens.

For **Ukrainian techno-thriller prose** («напиши як Том Кленсі», сцена в стилі
*Red Storm Rising*) open **`tom-clancy-style`** — that skill owns narration,
metric units, and procedural voice; this one owns the app surface.

---

## 1. What it feels like

- **Situation room, not marketing site.** Paper-dark chrome, map as the hero,
  journal as the briefing.
- **Named metal.** Units, roads, harbours, divisions — real designations when
  known; mark fiction when the novel invents them.
- **1989 freeze-frame.** Borders and blocs as of late Cold War (FRG/GDR split,
  USSR, Czechoslovakia, Yugoslavia). Modern country names on tiles are a bug.
- **Quiet dread, not spectacle.** No explosions GIFs, no anime markers, no
  purple glow. Tension comes from order-of-battle density and place names.

---

## 2. Tokens (do not reinvent)

Already in `src/styles.css` `@theme`. Reuse; do not add a second palette.

| Token | Role |
|---|---|
| `--color-paper` `#101315` | App background |
| `--color-card` `#1a1f22` | Panels, journal, popups |
| `--color-ink` `#e8e3d6` | Primary text (warm off-white) |
| `--color-muted` `#969e99` | Secondary text |
| `--color-line` `#e2583e` | Accent / alert (coral-red, sparingly) |
| `--color-fjord` `#5fb0d6` | Eyebrows, water-linked accents |
| `--color-water` / `--color-land` | Map massing |
| `--color-bloc-nato/pact/ussr/neutral` | 1989 overlay fills |
| `--font-serif` Literata | Titles (`h1`/`h2`) |
| `--font-sans` Source Sans 3 | Body, chips, UI |

**Rules:** no raw hex in JSX; no Inter/Roboto/system-only redesign; no purple
primary; no cream/terracotta “AI brochure” look.

---

## 3. Layout grammar

Campaign screens use **`CampaignPage`**:

1. **Topbar** — eyebrow (icon + theatre name) · serif title · `CampaignNav` ·
   short meta (`N кроків · …`).
2. **Stage** — `map-pane` (Leaflet + legend overlay) beside **`journal`**.
3. **Journal** — prev / play / next · `phase` · numbered `h2` · place · party ·
   body · footer `note`.

Do not replace this with cards-in-a-grid or a dashboard of KPIs. New campaigns
extend the same shell.

---

## 4. Map doctrine (summary)

Full rules in `references/map.md`.

- Dark **label-free** raster (MapTiler dataviz-dark with key, else Esri World
  Dark Gray Base). Never CARTO `dark_nolabels` (watermark).
- Vector overlay from `theatre.json`: 1989 blocs, shelf, rivers, lakes, urban.
  Colours via `.bm-*` CSS classes only.
- Book events: `.ev-badge` pins; **approximate** locations dashed + explicit
  «Місце умовне…» in the popup.
- Forces: compact chips (ГСВГ / NATO / …); popups auto-pan clear of the legend.
- Legend stays on the map: route/plan/watch swatches, events, blocs, optional
  «Сили 1989» toggle.

---

## 5. Narrative doctrine (summary)

Full rules in `references/voice.md`.

- Ukrainian UI by default; place names can keep Latin in `place` (e.g.
  `Hafnarfjörður · шосе 41`).
- Bodies read like a field journal: who, where, what unit, what happens next —
  not slogans.
- When the novel disagrees with 1989 tables of organisation, **say so in the
  body** (klens already does this for book “20-та гвардійська танкова”).
- Prefer concrete nouns: дивізія, гвардійська, шосе, бухта, рація — over
  adjectives.

---

## 6. Anti-patterns (reject on sight)

- Modern political basemap labels (“Germany”, “Ukraine”) fighting the 1989 overlay.
- Soft UI kits, glassmorphism, neon borders, emoji unit markers.
- Inventing unit numbers without a source note.
- Hiding uncertainty — always mark approximate pins and book-only formations.
- English-only chrome on campaign pages (meta/eyebrows stay Ukrainian unless
  the user asks otherwise).

---

## Finish checklist

- Tokens from `@theme`; Literata + Source Sans 3 only.
- Map still dark, label-free tiles, `.bm-*` / `.ev-*` / force chips unchanged in spirit.
- Journal entries have phase, place, party, honest body.
- Approximate / book-vs-history called out where needed.
- Mobile: map+journal usable; legend readable; no horizontal overflow.
