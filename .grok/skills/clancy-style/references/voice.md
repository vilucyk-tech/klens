# Voice — журнал Кленсі

## Register

Write like a **briefing officer who has read the novel and the ORBAT**: calm,
specific, slightly dry. Ukrainian for UI chrome and journal bodies.

Good:

> Лейтенант Майкл Д. Едвардс… Ракети «повітря-земля» накривають Кефлавік:
> пожежне депо, заправка «Ессо», смуги, «Сентрі».

Bad:

> Епічна битва починається! Герої тікають під шквалом вогню 🔥

## Journal card fields

Every step/force entry should carry:

| Field | Intent |
|---|---|
| `phase` | Short arc label («До удару і втеча», «Кінець коліс») |
| `name` | Place or action title the reader remembers |
| `place` | Geography + role (`Keflavík · авіабаза НАТО`) |
| `party` / `forces` | Named people or formations |
| `body` | What happens; units; next move |

Numbering (`1`, `2`, …) is structural in `CampaignPage` — do not put “Крок 1”
inside the title string.

## Book vs history

klens is **literature mapped onto a 1989 freeze-frame**. When they diverge:

1. Keep the novel’s beat in the journal (it is the product).
2. Add one plain sentence that the 1989 штат differs — see `forces.ts`
   notes on the book’s “20-та гвардійська танкова” under Alfeld.
3. Never silently “correct” the novel into a pure wargame, or the reverse.

## Naming

- Ukrainian designations with accepted abbreviations: `ГСВГ`, `гв. тд`, `мсд`.
- Latin for Icelandic/German place names when that is how maps label them;
  Ukrainian gloss beside them when helpful.
- Callsigns and ship names in guillemets «» as in existing copy.

## Length

Bodies: roughly **2–5 sentences**. Enough to orient the map pin; not a chapter.
Force chips stay short; detail lives in the popup/`body`.

## Tone blacklist

Motivational poster language, meme slang, modern Twitter cadence, exclamation
stacks, emoji, and invented “classified” stamps that the app does not use.
