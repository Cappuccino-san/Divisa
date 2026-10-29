# Divisa — outfit chatbot

Divisa (Italian for *uniform*) is an outfit chatbot. Pick Male or Female,
tell it the piece you want to wear, and it builds complete outfits around
that piece — the piece stays locked in every outfit, while bottoms, layers,
shoes, socks and accessories change to fit each occasion.

## Features

- **Male / Female presets** with genuinely separate clothing. Every garment
  is tagged male, female, or unisex (see `js/gender.js`); Male never gets
  female-only items (dress, skirt, blouse, heels, …) and Female never gets
  male-only items (Oxfords, Derbies, Brogues, Wingtips, Monk Straps,
  Gurkha pants, Kilt, …).
- **Chatbot thread that looks like a chatbot**: bot avatar, left bot bubbles,
  right user bubbles, typing indicator, messaging input bar, suggested replies.
- **Locked key pieces**: one piece, or several (“black shirt and black shoes”),
  stays fixed in every outfit.
- **13 occasions**, Night Out first and default, then Club, Dinner, Family
  Gathering, Date Night, Brunch / Day Out, Party, Wedding, Formal,
  Concert / Gig, Christening, Job Interview, Work / Smart.
- **Outfit cards**: one card per occasion with a carousel (arrows, dots,
  “Option X of 3”, favourite heart), a Model / Flat-lay toggle, an illustrated
  model figure coloured by the outfit, and flat-lay tiles with category,
  item name, shade name and hex.
- **Wardrobe categories & catalogue breakdown**: TOP, OUTERWEAR, BOTTOM, FOOTWEAR,
  browsable in the wardrobe library. Total catalogue is 301 items: 288 Twelve70
  items (TOP 64, OUTERWEAR 68, BOTTOM 34, FOOTWEAR 122) plus 13 female staple
  garments (Dress, Shirt Dress, Blouse, Camisole, Crop Top, Jumpsuit, Skirt,
  Leggings, Heels, Ballet Flats, Flats, Stilettos, Pumps).
  The library shows the filtered count per gender: Male shows 288 items (all
  Twelve70 items, excluding female staples); Female shows 285 items (272 Twelve70
  items fitting female plus the 13 female staples). Item names only are used —
  no Twelve70 images or text are copied.
- **Parser**: longest-match / consume-the-words, so “dress shirt” is one item,
  never also a dress. Colour barrier: a colour must not bleed into the next
  item — “white sambas and a harrington” is White Sambas + plain Harrington.
- **Sock rules** on every outfit: dress socks match trousers, not shoes;
  no-show socks for loafers/sneakers in casual contexts; crew socks for boots;
  sheer nude hosiery for female skirt/dress + heels; opaque tights for boots
  with a skirt; bare ankle for heels with trousers; sandals are barefoot.
- **Why it works notes, palettes, conversational replies**, and dislike
  handling: “I don't like these” asks what didn't work (too dressy, too dark,
  shoes, layers, vibe) and pivots instead of re-serving the same looks.
- **Wedding-white rule & guard**: for weddings, Divisa never proposes wearing
  white in any form, unless it is for a male white dress shirt. All other white
  guest items (white dress, white blouse, white skirt, white trousers, white
  shoes, white suit, or ivory / cream / champagne equivalents) are flagged as
  reserved for the bride before committing the lock, with navy, emerald, or
  burgundy suggested instead via conversational reply handling and one-click
  chips ([Switch to Navy] and [Pick another colour]).
- **Dinner for men does not default to a blazer** (overshirt / bomber /
  sweater instead). Blazers stay for Wedding, Formal, Work and Job Interview.

## Architecture

Vanilla HTML / CSS / JS, no build step, no dependencies, no server.
Plain `<script>` tags in dependency order, so the folder works by just
opening `index.html` — ES modules and `fetch()` of local JSON are avoided
on purpose, because both are blocked by some browsers under `file://`.

```
index.html          Thin shell: markup + script tags in dependency order
css/style.css       All styles: dark editorial theme, chat thread, cards
js/categories.js    Twelve70 vocabulary (288 items) + female staples
js/gender.js        Gender classification: male / female / unisex
js/parser.js        Longest-match parser, colour barrier, occasion words
js/outfits.js       13 occasions, templates (3 variants each, per gender),
                    sock rules, outfit builder
js/model.js         Illustrated model SVG + flat-lay / item-list rendering
js/chat.js          Conversational reply logic (greetings, colour pairs,
                    dislike handling, wedding-white guard) — DOM-free
js/main.js          Page wiring: state, gender/occasions, library, chat
                    thread, carousel, model/flat-lay toggle, favourites
data/categories.json  Same catalogue as JSON, for tooling / reference
                    (the page itself uses js/categories.js, see above)
```

Data flow: user text → `DivisaParser.parseInput(text, gender)` → locks
(filtered by `DivisaGender.audFits`) → `DivisaOutfits.buildOutfit(gender,
occasion, locks, variant)` → `DivisaModel.modelSVG / flatLayHTML` for
rendering. Chat replies are produced by `DivisaChat` in `js/chat.js`;
`js/main.js` only renders them.

## How to run locally

Option A — just open it:

```
open index.html
```

Option B — serve the folder (recommended, so fonts and any future
fetches behave the same as on a live site):

```
python3 -m http.server 8000
# then open http://localhost:8000/
```

No install, no build, no environment variables.

## How to deploy as a static site

Copy the whole `divisa/` folder to any static host (GitHub Pages,
Netlify, Vercel, Cloudflare Pages, or your portfolio site's static
folder) and point the site at `index.html`. There is no server code,
no database, and no API key to configure.

For a portfolio site, the usual pattern is to deploy this folder as a
subdirectory, e.g. `https://your-site.example/divisa/`, and link to it
from your projects page.

## How to extend

- **Add an occasion**: add an entry to `OCCASIONS` in `js/outfits.js`,
  then add a male pool and a female pool with the same id (tops, bottoms,
  shoes, layers, finishings, notes — three of each, aligned by variant).
  The occasion pills, parser words, and carousel pick it up automatically
  if you also add its keyword to `OCCASION_WORDS` in `js/parser.js`.
- **Add a garment**: add its name to the right category in
  `js/categories.js` (and to `data/categories.json` for parity). Gender is
  derived by `classifyAud()` in `js/gender.js` — add an explicit rule there
  only if the name is ambiguous (e.g. a new female-only or male-only item).
- **Add a template**: add or edit a pool in `js/outfits.js`. Variant 0 is
  the first option shown, variant 1 is “Another option” step 1, variant 2
  is step 2. Keep the note with the outfit — it is the “Why it works” text.
- **Change a sock rule**: edit `sockFor()` in `js/outfits.js`. It receives
  gender, occasion id, and the resolved outfit, so rules can key on shoes,
  bottom, formality, or dress vs trousers.
- **Change chat replies**: edit `js/chat.js` only. It has no DOM code, so
  reply logic can be tested in Node without a browser.

## Known limitations (honest, by design)

- **Illustrated model, not photo try-on.** The model is a colour-filled
  SVG figure, not a photograph of a real person wearing the clothes.
  Real photo try-on would need a separate image-generation / try-on
  service and is out of scope for a static page.
- **Rule-based chat, not a live model.** Replies come from templates,
  a colour-pairing guide, and scripted feedback handling. There is no
  LLM call, no account, and no conversation memory beyond the session.
- **Favourites and locks are session-only.** They live in memory in
  `js/main.js` and reset on reload or “Start over”. There is no
  localStorage, database, or login in this build.
- **Colour-window quirk (fixed for the common case).** Colours are read
  only from the text after the previous garment match, which fixes the
  reported “white sambas and a harrington” case. Very unusual phrasing
  (e.g. a colour mentioned far from its garment) can still mis-attach.
- **Not live browser click-tested in this build.** The JS was syntax-
  checked and the parser / builder were exercised headlessly in Node
  (see Verification below). Click through the carousel, model/flat-lay
  toggle, gender switch, and category library in a browser after any
  change to `js/main.js`.

## Verification done for this build

- `node --check` on every `js/*.js` file — all pass.
- Headless Node exercise of the parser / builder (loading
  `categories.js`, `gender.js`, `parser.js`, `outfits.js`, `model.js`
  in a VM, no DOM): Male + “green dress shirt” → exactly one lock,
  Green Dress Shirt, male model, no dress; “white sambas and a
  harrington” → White Sambas + plain Harrington; “black shirt and
  black shoes” → both black; occasions list starts with Night Out;
  carousel data exists for all 13 occasions × both genders (3 variants
  each); model SVG contains no dress silhouette for the male
  dress-shirt case.
