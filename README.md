# Divisa: Zero-Dependency Deterministic Outfit Stylist Chatbot

[![CI/CD Pipeline](https://github.com/Cappuccino-san/Divisa/actions/workflows/ci.yml/badge.svg)](https://github.com/Cappuccino-san/Divisa/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/Cappuccino-san/Divisa/actions/workflows/pages.yml/badge.svg)](https://cappuccino-san.github.io/Divisa/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26.svg?logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6.svg?logo=css3&logoColor=white)](css/style.css)
[![JavaScript ES6+](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E.svg?logo=javascript&logoColor=black)](js/main.js)
[![Node.js 20+ Tests](https://img.shields.io/badge/Node.js-20+-339933.svg?logo=node.js&logoColor=white)](tests/divisa.test.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0A3A60.svg)](index.html)

**Divisa** (Italian for *uniform*) is a zero-dependency, deterministic outfit stylist chatbot built in vanilla HTML, CSS, and JavaScript. Pick **Male** or **Female**, tell it the key piece(s) you want to wear, and Divisa builds complete outfits around those locked anchors across 13 occasions—adjusting trousers, layers, shoes, socks/hosiery, and styling notes without external APIs, build steps, or runtime servers.

> **Live Stylist App (GitHub Pages):** [https://cappuccino-san.github.io/Divisa/](https://cappuccino-san.github.io/Divisa/)

---

## Quickstart

Divisa runs directly in any modern browser with zero installation, zero build step, and zero environment variables.

### 1. Open Directly (Zero-Server `file://` Mode)

```bash
git clone https://github.com/Cappuccino-san/Divisa.git
cd Divisa

# Open directly in your default browser:
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### 2. Serve Locally Over HTTP (Recommended)

```bash
python3 -m http.server 8000
# Open http://localhost:8000/
```

### 3. Run Automated Verification & Unit Tests (100% Offline)

Requires Node.js >= 20 (uses Node's built-in test runner with zero `npm install` required):

```bash
# Check syntax across all browser scripts and test files
for f in js/*.js tests/*.mjs; do node --check "$f"; done

# Validate HTML structure, script load order, CSS brace balance, and JSON/JS catalogue parity
node tests/lint.mjs

# Run deterministic unit & smoke test suite
node --test tests/divisa.test.mjs
```

---

## System Architecture

Divisa enforces a strict separation between **DOM-free deterministic styling engines** (`js/categories.js` through `js/chat.js`) and **browser UI wiring** (`js/main.js`). Scripts load via ordered plain `<script>` tags rather than ES modules or local `fetch()` calls so the application works identically under `file://` and hosted HTTP(S).

| Module | Responsibility | DOM-Free |
| :--- | :--- | :---: |
| [`index.html`](index.html) | Semantic shell, accessibility landmarks, and ordered `<script>` manifest | — |
| [`css/style.css`](css/style.css) | Dark editorial theme, responsive chat thread, outfit carousel, and flat-lay tiles | — |
| [`js/categories.js`](js/categories.js) | 301-item wardrobe vocabulary (288 Twelve70 items + 13 female staples) | Yes |
| [`data/categories.json`](data/categories.json) | Canonical JSON mirror of Twelve70 categories verified in CI for strict parity | — |
| [`js/gender.js`](js/gender.js) | Deterministic `male` / `female` / `unisex` classifier (`classifyAud`, `audFits`) | Yes |
| [`js/parser.js`](js/parser.js) | Longest-match garment extractor, colour barrier, and occasion detector | Yes |
| [`js/outfits.js`](js/outfits.js) | 13 occasions × 2 genders × 3 variants (78 templates), sock/hosiery rules, builder | Yes |
| [`js/model.js`](js/model.js) | Colour-filled illustrated SVG model figure, flat-lay HTML, and XSS escaping | Yes |
| [`js/chat.js`](js/chat.js) | Conversational reply engine, colour-pairing guide, dislike pivot, wedding-white guard | Yes |
| [`js/main.js`](js/main.js) | Session-only browser state, chat thread, wardrobe drawer, carousel, and toggles | No |

### Architecture Overview

```mermaid
%%{init: {'flowchart': {'htmlLabels': false}}}%%
graph TD
    subgraph UI["Browser UI Layer (index.html + js/main.js)"]
        User["User Chat Input & Wardrobe Drawer"]
        State["In-Memory Session State (gender, occasions, locks, carousel)"]
        View["Chat Thread, Outfit Cards & Model / Flat-Lay Toggle"]
    end

    subgraph Data["Catalogue & Classification (DOM-Free)"]
        Cats["js/categories.js (301 Items: 288 Twelve70 + 13 Female Staples)"]
        JSONMirror["data/categories.json (CI Parity Mirror)"]
        Gender["js/gender.js (classifyAud / audFits / filterLocksForGender)"]
    end

    subgraph Engine["Deterministic Styling Pipeline (DOM-Free)"]
        Parser["js/parser.js (Longest-Match + Colour Barrier + Occasions)"]
        Chat["js/chat.js (Wedding-White Guard + Dislike Pivot + Colour Guide)"]
        Outfits["js/outfits.js (13 Occasions x 3 Variants + Sock Rules)"]
        Model["js/model.js (Illustrated SVG + Flat-Lay + HTML Escaping)"]
    end

    User --> State
    Cats --> Gender
    Cats -.->|CI Parity Check| JSONMirror
    Gender --> Parser
    State -->|Raw Text + Gender| Parser
    Parser -->|Locks + Occasions| Chat
    Chat -->|Validated Locks + Replies| Outfits
    Gender -->|Safety Filter| Outfits
    Outfits -->|Resolved Outfit + Socks| Model
    Model -->|Escaped HTML + SVG| View
    Chat -->|Bot Bubbles + Action Chips| View
```

---

## Engineering Differentiation & Domain Rules

- **Strict Gender Separation**: Every garment in the 301-item catalogue (288 Twelve70 items across `TOP` 64, `OUTERWEAR` 68, `BOTTOM` 34, `FOOTWEAR` 122 + 13 female staples) is classified at runtime as `male`, `female`, or `unisex`. Male renders 288 items (excluding female staples); Female renders 283 items (270 fitting Twelve70 items + 13 female staples). Adjective compounds (`Dress Shirt`, `Dress Shoes`, `Dress Trousers`, `Oxford Shirt`) remain unisex and never misclassify as gowns or male dress shoes.
- **Longest-Match Consumption & Colour Barrier**: `DivisaParser.parseInput()` sorts garment phrases longest-first and consumes matched character spans so `"green dress shirt"` yields one `Green Dress Shirt` lock—never also `"Dress"`. Colour lookup is bounded to the slice between the prior match and current match, ensuring `"white sambas and a harrington"` yields `White Sambas` + plain `Harrington`.
- **Wedding-White Etiquette Guard**: For the `wedding` occasion, `DivisaChat.weddingWhiteGuard()` intercepts `white`, `ivory`, `cream`, and `champagne` guest anchors (with **male white dress shirt** as the sole exception) before committing the lock and offers one-click `[Switch to Navy]` or `[Pick another colour]` chips.
- **Context-Aware Footwear & Sock Rules**: `DivisaOutfits.sockFor()` enforces barefoot sandals, sheer nude hosiery for dresses/skirts with heels, bare ankle for heels with trousers, opaque tights for boots with skirts, invisible no-show socks for casual loafers, trouser-matched dress socks for formal loafers/oxfords, crew socks for boots, and shoe-matched ankle socks for sneakers.
- **Occasion Nuance & Dislike Pivoting**: Men's **Dinner** intentionally avoids defaulting to a blazer (using overshirts, bombers, or knitwear instead), reserving blazers for Wedding, Formal, Work, and Job Interview. Dislike feedback (`"I don't like these"`) diagnoses why (`too dressy`, `too dark`, `shoes`, `layers`, `vibe`) and pivots instead of cycling stale looks.
- **Headless Testability & Zero-Runtime Secrets**: Because all 6 domain modules are DOM-free, the full parser, gender filter, 78 outfit templates, SVG renderer, HTML escaper, and wedding-white guard execute deterministically in Node (`tests/divisa.test.mjs`) with zero external dependencies or API keys.

---

## Extending Divisa

- **Add an occasion**: Add an entry to `OCCASIONS` plus aligned 3-variant male/female pools in [`js/outfits.js`](js/outfits.js), and register its keywords in `OCCASION_WORDS` inside [`js/parser.js`](js/parser.js).
- **Add a garment**: Add the item to [`js/categories.js`](js/categories.js) and mirror it in [`data/categories.json`](data/categories.json) (`node tests/lint.mjs` enforces parity). Update [`js/gender.js`](js/gender.js) only if the name requires explicit male-only or female-only tagging.
- **Adjust sock rules**: Edit `sockFor()` in [`js/outfits.js`](js/outfits.js).
- **Adjust chat replies or guards**: Edit [`js/chat.js`](js/chat.js) and add a corresponding assertion in [`tests/divisa.test.mjs`](tests/divisa.test.mjs).

---

## Known Limitations (By Design)

- **Illustrated SVG figure, not photo try-on**: `js/model.js` renders a colour-filled editorial SVG silhouette rather than photorealistic virtual try-on.
- **Deterministic rule-based chat**: Replies come from curated templates, colour-pairing tables, and structured feedback handlers—no LLM calls, no accounts, and no persistent storage across reloads.
- **Session-only memory**: Gender, locks, occasions, and favourites live in memory in `js/main.js` and reset on page reload or **Start over**.

---

## Deployment (Static Hosting / GitHub Pages)

Divisa ships with an automated GitHub Pages workflow ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) that stages `index.html`, `css/`, `js/`, `data/`, and `.nojekyll` and deploys on pushes to `main` once GitHub Pages (**Settings -> Pages -> Source: GitHub Actions**) is enabled. The same static directory can also be deployed verbatim to Netlify, Vercel, or Cloudflare Pages with zero configuration.

---

## Governance, Licensing & Standards

Divisa is open-source software governed by the following repository standards:

- [LICENSE](LICENSE): MIT License — Copyright (c) 2026 Divisa (Cappuccino-san).
- [CONTRIBUTING.md](CONTRIBUTING.md): Local prerequisites, offline lint/test workflow, domain invariants, and PR guidelines.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): Contributor Covenant v2.1.
- [SECURITY.md](SECURITY.md): Vulnerability reporting policy, response SLAs, and client-side security posture.
- [Issue Templates](.github/ISSUE_TEMPLATE/): Structured [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md) and [Feature Request](.github/ISSUE_TEMPLATE/feature_request.md) templates.
- [Pull Request Template](.github/pull_request_template.md): Domain invariant checklist and verification table.
