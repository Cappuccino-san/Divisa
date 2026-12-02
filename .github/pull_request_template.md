## Summary of Changes

Provide a clear overview of the motivation, changes made, and user-facing impact.

### Type of Change
- [ ] Bug fix (non-breaking change fixing parser, styling rules, or UI behavior)
- [ ] New feature (new occasion, garment, rule, or UI enhancement)
- [ ] Refactor / code quality improvement
- [ ] Documentation / governance update
- [ ] CI / CD / GitHub Pages automation

---

## Divisa Domain Verification Checklist

- [ ] **Zero-Dependency `file://` Compatibility**: No ES module imports or local `fetch()` calls introduced; scripts remain ordered in `index.html`.
- [ ] **Catalogue Parity**: Any garment changes keep `js/categories.js` and `data/categories.json` strictly in sync.
- [ ] **Gender Separation**: Opposite-gender garments remain properly classified and filtered across parser, library, and outfit builder.
- [ ] **Wedding-White Guard**: Wedding-white protections remain intact (male white dress shirt as sole exception).
- [ ] **HTML Escaping**: All dynamic text rendered into HTML uses `DivisaModel.esc()`.

---

## Local Verification Table

| Check | Command | Result |
| :--- | :--- | :--- |
| **JS Syntax Check** | `for f in js/*.js tests/*.mjs; do node --check "$f"; done` | [ ] Pass |
| **Static Lint & Parity** | `node tests/lint.mjs` | [ ] Pass |
| **Unit & Smoke Tests** | `node --test tests/divisa.test.mjs` | [ ] Pass |

---

## Related Issues / Tickets

Closes #
