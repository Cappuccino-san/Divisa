# Divisa — Deterministic Outfit Stylist Chatbot

[![CI](https://github.com/Cappuccino-san/Divisa/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Cappuccino-san/Divisa/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Cappuccino-san/Divisa)](https://github.com/Cappuccino-san/Divisa/releases)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26.svg?logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6.svg?logo=css3&logoColor=white)](css/style.css)
[![JavaScript ES6+](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E.svg?logo=javascript&logoColor=black)](js/main.js)
[![Zero-Build Browser App](https://img.shields.io/badge/Build-Zero--Step%20Static-0A3A60.svg)](index.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Divisa** (Italian for *uniform*) is a zero-dependency, deterministic outfit stylist chatbot built in vanilla HTML, CSS, and JavaScript. Lock a key garment, choose **Male** or **Female**, and Divisa builds complete looks around that anchor across **13 occasions** with illustrated SVG model figures and flat-lay previews—running 100% locally in any modern browser with no build step, backend, or external APIs.

> **Live App (GitHub Pages):** [https://cappuccino-san.github.io/Divisa/](https://cappuccino-san.github.io/Divisa/)

---

## Key Systems & Features

- **301-Item Wardrobe Catalogue (`js/categories.js`, `data/categories.json`)**: 288 Twelve70 wardrobe items plus 13 female staples, verified in CI for strict JSON/JS parity.
- **Gender-Separated Filtering (`js/gender.js`)**: Deterministic `male`, `female`, and `unisex` classification (`classifyAud`, `audFits`) that keeps locked anchors consistent.
- **Longest-Match Garment & Occasion Parser (`js/parser.js`)**: Extracts garments, enforces colour barriers, and detects occasions from natural chat input.
- **78 Outfit Templates (`js/outfits.js`)**: Covers all **13 occasions × 2 genders × 3 variants** (with Night Out first), plus footwear/formality sock & hosiery rules.
- **Dual Preview Modes (`js/model.js`)**: Colour-filled illustrated SVG model silhouettes (with dress-only silhouette guards) and flat-lay tile views, with XSS-safe HTML escaping (`DivisaModel.esc()`).
- **Conversational Guardrails (`js/chat.js`)**: Colour-pairing guidance, dislike pivots, and a wedding-white guard.

### Architecture

Divisa separates **DOM-free deterministic styling engines** (`js/categories.js` through `js/chat.js`) from **browser UI wiring** (`js/main.js`), loaded via ordered `<script>` tags so the app works identically under `file://` and hosted HTTP(S).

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
    Gender --> Parser
    State --> Chat
    Parser --> Outfits
    Outfits --> Model
    Model --> View
```

---

## Quick Start / Installation

Divisa requires zero installation, zero `npm install`, and zero environment variables.

### Option 1: Open Directly (`file://`)

```bash
git clone https://github.com/Cappuccino-san/Divisa.git
cd Divisa
start index.html   # Windows (use `open` on macOS, `xdg-open` on Linux)
```

### Option 2: Serve Locally Over HTTP

```bash
python3 -m http.server 8000
# Open http://localhost:8000/
```

---

## Verification / Testing

Requires Node.js >= 20 (uses Node's built-in test runner):

```bash
# 1. Syntax check all browser scripts and test files
for f in js/*.js tests/*.mjs; do node --check "$f"; done

# 2. Static HTML, CSS, JSON & catalogue parity lint
node tests/lint.mjs

# 3. Deterministic unit & smoke test suite (7 tests)
node --test tests/divisa.test.mjs
```

---

## Latest Release Highlights (`v0.1.0`)

- **Complete 301-Item Catalogue & 78 Outfit Templates**: 13 occasions × 2 genders × 3 variants with sock/hosiery rules and wedding-white guard.
- **Model & Flat-Lay Previews**: Illustrated SVG model silhouettes and flat-lay outfit cards with XSS-safe escaping.
- **CI/CD & Governance**: GitHub Actions CI (`ci.yml`) with Gitleaks secret scanning, static lint, unit tests, HTTP smoke test, Dependabot, and issue/PR templates.

---

## Roadmap

- [ ] Custom user wardrobe import/export (JSON)
- [ ] Seasonal weather & layering modifiers
- [ ] Expanded accessory & footwear pairings
