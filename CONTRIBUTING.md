# Contributing to Divisa

Thank you for your interest in contributing to **Divisa**! Divisa is a zero-dependency, deterministic outfit stylist chatbot built with vanilla HTML, CSS, and JavaScript.

---

## Code of Conduct

All contributors are expected to uphold the [Contributor Covenant v2.1](CODE_OF_CONDUCT.md).

---

## Local Development Setup

### Prerequisites

- **Any modern web browser** to run `index.html` directly (works under `file://` with no build step).
- **Node.js >= 20** (tested on Node 22) to run the zero-dependency syntax check, static linter, and `node:test` unit suite.
- **Python 3** (optional) to serve the static files locally over HTTP (`python3 -m http.server 8000`).
- **pre-commit** (optional) to enable local Gitleaks secret scanning before commits (`pip install pre-commit && pre-commit install`).

### Running Locally

```bash
git clone https://github.com/Cappuccino-san/Divisa.git
cd Divisa

# Option A: Serve over local HTTP (recommended)
python3 -m http.server 8000
# Open http://localhost:8000/

# Option B: Open index.html directly in your browser
open index.html
```

---

## Verification, Linting & Testing

Divisa uses Node.js built-in tooling with zero npm dependencies so verification stays fast and 100% offline:

```bash
# 1. Syntax-check every JavaScript file
for f in js/*.js tests/*.mjs; do node --check "$f"; done

# 2. Validate HTML structure, script load order, CSS brace balance, and JSON/JS catalogue parity
node tests/lint.mjs

# 3. Run the deterministic unit & smoke test suite
node --test tests/divisa.test.mjs
```

---

## Architecture & Extension Guidelines

1. **Preserve Zero-Dependency `file://` Compatibility**:
   - Keep scripts as plain IIFE `<script>` tags loaded in dependency order in `index.html` (`categories.js` -> `gender.js` -> `parser.js` -> `outfits.js` -> `model.js` -> `chat.js` -> `main.js`).
   - Do not introduce ES module imports or `fetch()` calls for local JSON data that break under `file://`.
2. **Maintain Catalogue Parity**:
   - Whenever you add or edit a garment in `js/categories.js`, update `data/categories.json` in lockstep (`node tests/lint.mjs` enforces strict equality).
3. **Preserve Domain Invariants**:
   - **Gender separation**: Verify `DivisaGender.classifyAud()` and `audFits()` never leak female-only garments into Male or male-only garments into Female.
   - **Longest-match & colour barrier**: Keep `js/parser.js` consuming longest garment phrases first and restricting colour binding to the segment after the previous match.
   - **Wedding-white guard**: Never bypass `DivisaChat.weddingWhiteGuard()` (sole exception: male white dress shirt).
   - **DOM-free core modules**: Keep `js/categories.js`, `js/gender.js`, `js/parser.js`, `js/outfits.js`, `js/model.js`, and `js/chat.js` DOM-free so they remain testable headlessly in Node.
4. **Output Escaping**:
   - Escape any dynamic or user-provided strings rendered into HTML via `DivisaModel.esc()`.

---

## Pull Request Guidelines

1. **Branch Naming**:
   - `feat/<description>` for new capabilities (occasions, garments, UI improvements)
   - `fix/<description>` for bug fixes
   - `chore/<description>` for CI, governance, or documentation updates
2. **Commit Messages**:
   - Follow Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
3. **Pre-Submit Checklist**:
   - All syntax checks, `node tests/lint.mjs`, and `node --test tests/divisa.test.mjs` pass locally.
   - Complete `.github/pull_request_template.md` when opening your PR.
