import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const errors = [];

function fail(msg) {
  errors.push(msg);
}

// 1. Validate index.html structure, script order, and linked assets
const indexPath = path.join(ROOT, "index.html");
if (!fs.existsSync(indexPath)) {
  fail("Missing index.html at repository root.");
} else {
  const html = fs.readFileSync(indexPath, "utf8");
  if (!/^<!DOCTYPE html>/i.test(html.trim())) {
    fail("index.html must start with <!DOCTYPE html>.");
  }
  if (!/<html[^>]*\blang="en"/i.test(html)) {
    fail("index.html must declare lang=\"en\" on <html>.");
  }
  if (!/<meta[^>]*charset="utf-8"/i.test(html)) {
    fail("index.html must declare UTF-8 charset.");
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) {
    fail("index.html must include a non-empty <title>.");
  }

  // Verify every linked stylesheet and script exists on disk
  const assetRegex = /(?:href|src)="([^"]+)"/g;
  const scriptOrder = [];
  let match;
  while ((match = assetRegex.exec(html)) !== null) {
    const ref = match[1];
    if (/^https?:\/\//i.test(ref) || ref.startsWith("#")) continue;
    const full = path.join(ROOT, ref);
    if (!fs.existsSync(full)) {
      fail(`index.html references missing local asset: ${ref}`);
    }
    if (ref.endsWith(".js")) {
      scriptOrder.push(ref);
    }
  }

  const expectedOrder = [
    "js/categories.js",
    "js/gender.js",
    "js/parser.js",
    "js/outfits.js",
    "js/model.js",
    "js/chat.js",
    "js/main.js"
  ];
  if (JSON.stringify(scriptOrder) !== JSON.stringify(expectedOrder)) {
    fail(
      `Script load order mismatch in index.html. Expected ${JSON.stringify(expectedOrder)}, got ${JSON.stringify(scriptOrder)}`
    );
  }
}

// 2. Validate CSS brace balance and non-empty stylesheet
const cssPath = path.join(ROOT, "css", "style.css");
if (!fs.existsSync(cssPath)) {
  fail("Missing css/style.css.");
} else {
  const css = fs.readFileSync(cssPath, "utf8");
  if (css.trim().length === 0) {
    fail("css/style.css is empty.");
  }
  // Strip CSS comments before counting braces
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  for (const ch of stripped) {
    if (ch === "{") depth += 1;
    else if (ch === "}") depth -= 1;
    if (depth < 0) {
      fail("css/style.css has an unmatched closing brace '}'.");
      break;
    }
  }
  if (depth !== 0) {
    fail(`css/style.css has unbalanced braces (net depth ${depth}).`);
  }
}

// 3. Validate data/categories.json parses cleanly and matches js/categories.js
const jsonPath = path.join(ROOT, "data", "categories.json");
if (!fs.existsSync(jsonPath)) {
  fail("Missing data/categories.json.");
} else {
  try {
    const parsed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const sandbox = { window: {} };
    vm.runInNewContext(
      fs.readFileSync(path.join(ROOT, "js", "categories.js"), "utf8"),
      sandbox,
      { filename: "js/categories.js" }
    );
    const jsCats = sandbox.window.DIVISA_CATEGORIES;
    if (!Array.isArray(parsed.categories) || !Array.isArray(jsCats)) {
      fail("categories.json or js/categories.js missing categories array.");
    } else if (JSON.stringify(parsed.categories) !== JSON.stringify(jsCats)) {
      fail("data/categories.json is out of sync with js/categories.js.");
    }
  } catch (err) {
    fail(`Failed to validate data/categories.json: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error("Divisa lint failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("Divisa static lint passed (HTML structure, script order, CSS braces, JSON/JS catalogue parity).");
