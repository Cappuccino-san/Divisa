import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadDivisaRuntime() {
  const sandbox = { window: {} };
  const files = [
    "js/categories.js",
    "js/gender.js",
    "js/parser.js",
    "js/outfits.js",
    "js/model.js",
    "js/chat.js"
  ];
  for (const rel of files) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInNewContext(code, sandbox, { filename: rel });
  }
  return sandbox.window;
}

const divisa = loadDivisaRuntime();

test("catalogue counts match documented 301 items and gender-filtered totals", () => {
  const twelve70Count = divisa.DIVISA_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );
  const femaleStaplesCount = divisa.DIVISA_FEMALE_STAPLES.length;

  assert.equal(twelve70Count, 288, "Twelve70 catalogue should contain 288 items");
  assert.equal(femaleStaplesCount, 13, "Female staples should contain 13 items");
  assert.equal(twelve70Count + femaleStaplesCount, 301, "Total catalogue should be 301 items");

  const allItems = [
    ...divisa.DIVISA_CATEGORIES.flatMap((c) => c.items),
    ...divisa.DIVISA_FEMALE_STAPLES.map((s) => s.name)
  ];

  const maleItems = allItems.filter((name) =>
    divisa.DivisaGender.audFits("male", divisa.DivisaGender.classifyAud(name))
  );
  const femaleItems = allItems.filter((name) =>
    divisa.DivisaGender.audFits("female", divisa.DivisaGender.classifyAud(name))
  );

  assert.equal(maleItems.length, 288, "Male filtered library should contain 288 items");
  assert.equal(femaleItems.length, 283, "Female filtered library should contain 283 items (270 Twelve70 + 13 staples)");
});

test("gender classification separates male-only, female-only, and unisex adjectives cleanly", () => {
  const { classifyAud, audFits, filterLocksForGender } = divisa.DivisaGender;

  // Unisex adjective phrases must NOT be misclassified as female gown or male shoe
  assert.equal(classifyAud("Dress Shirt"), "unisex");
  assert.equal(classifyAud("Dress Shoes"), "unisex");
  assert.equal(classifyAud("Dress Trousers"), "unisex");
  assert.equal(classifyAud("Oxford Shirt"), "unisex");

  // Female-only garments
  for (const item of ["Dress", "Shirt Dress", "Skirt", "Blouse", "Heels", "Crop Top", "Pumps"]) {
    assert.equal(classifyAud(item), "female", `${item} should be female`);
    assert.equal(audFits("male", classifyAud(item)), false);
    assert.equal(audFits("female", classifyAud(item)), true);
  }

  // Male-only garments
  for (const item of ["Oxfords", "Derbies", "Brogues", "Wingtips", "Monk Strap", "Gurkha Pants", "Kilt"]) {
    assert.equal(classifyAud(item), "male", `${item} should be male`);
    assert.equal(audFits("female", classifyAud(item)), false);
    assert.equal(audFits("male", classifyAud(item)), true);
  }

  const mixed = [
    { name: "Dress", aud: "female" },
    { name: "Oxfords", aud: "male" },
    { name: "T-Shirt", aud: "unisex" }
  ];
  assert.deepEqual(
    Array.from(filterLocksForGender(mixed, "male")).map((l) => l.name),
    ["Oxfords", "T-Shirt"]
  );
  assert.deepEqual(
    Array.from(filterLocksForGender(mixed, "female")).map((l) => l.name),
    ["Dress", "T-Shirt"]
  );
});

test("parser enforces longest-match, colour barrier, gender drop, and occasion detection", () => {
  const { parseInput } = divisa.DivisaParser;

  // Longest-match: "green dress shirt" -> single lock, never also "dress"
  const r1 = parseInput("I want to wear my green dress shirt to dinner", "male");
  assert.equal(r1.locks.length, 1);
  assert.equal(r1.locks[0].name, "Dress Shirt");
  assert.equal(r1.locks[0].color, "Green");
  assert.deepEqual(Array.from(r1.occasions), ["dinner"]);

  // Colour barrier: white must not bleed into harrington
  const r2 = parseInput("white sambas and a harrington", "male");
  assert.equal(r2.locks.length, 2);
  assert.equal(r2.locks[0].name, "Sambas");
  assert.equal(r2.locks[0].color, "White");
  assert.equal(r2.locks[1].name, "Harrington");
  assert.equal(r2.locks[1].color, null);

  // Dual explicit colours
  const r3 = parseInput("black shirt and black shoes for a gig", "male");
  assert.equal(r3.locks.length, 2);
  assert.equal(r3.locks[0].color, "Black");
  assert.equal(r3.locks[1].color, "Black");
  assert.deepEqual(Array.from(r3.occasions), ["concert"]);

  // Opposite-gender phrase consumed whole and dropped with no generic fallback
  const r4 = parseInput("black crop top and heels", "male");
  assert.equal(r4.locks.length, 0);

  // Female parses female-only pieces cleanly
  const r5 = parseInput("navy dress and black heels for wedding", "female");
  assert.equal(r5.locks.length, 2);
  assert.equal(r5.locks[0].name, "Dress");
  assert.equal(r5.locks[0].color, "Navy");
  assert.equal(r5.locks[1].name, "Heels");
  assert.deepEqual(Array.from(r5.occasions), ["wedding"]);
});

test("outfits cover all 13 occasions x both genders x 3 variants with Night Out first", () => {
  const { OCCASIONS, buildOutfit } = divisa.DivisaOutfits;

  assert.equal(OCCASIONS.length, 13);
  assert.equal(OCCASIONS[0].id, "nightout");
  assert.equal(OCCASIONS[0].label, "Night Out");

  for (const gender of ["male", "female"]) {
    for (const occ of OCCASIONS) {
      for (let v = 0; v < 3; v++) {
        const outfit = buildOutfit(gender, occ.id, [], v);
        assert.ok(outfit.top && outfit.top.name, `Missing top for ${gender}/${occ.id}/${v}`);
        assert.ok(outfit.bottom && outfit.bottom.name, `Missing bottom for ${gender}/${occ.id}/${v}`);
        assert.ok(outfit.shoes && outfit.shoes.name, `Missing shoes for ${gender}/${occ.id}/${v}`);
        assert.ok(outfit.layer && outfit.layer.name, `Missing layer for ${gender}/${occ.id}/${v}`);
        assert.ok(outfit.socks && outfit.socks.name, `Missing socks for ${gender}/${occ.id}/${v}`);
        assert.ok(typeof outfit.note === "string" && outfit.note.length > 0);
      }
    }
  }

  // Dinner for men must not default to a blazer
  for (let v = 0; v < 3; v++) {
    const dinner = buildOutfit("male", "dinner", [], v);
    assert.equal(/blazer/i.test(dinner.layer.name), false, "Male dinner should not default to a blazer");
  }
});

test("sock rules match footwear, formality, and silhouette", () => {
  const { sockFor } = divisa.DivisaOutfits;

  const sandals = sockFor("male", "brunch", {
    top: { name: "White T-Shirt", color: "White", hex: "#F5F1E8" },
    bottom: { name: "Chinos", color: "Khaki", hex: "#C3B091" },
    shoes: { name: "Fisherman Sandals", color: "Brown", hex: "#7A4A2B" }
  });
  assert.match(sandals.name, /Bare Foot/i);

  const dressHeels = sockFor("female", "wedding", {
    top: { name: "Navy Dress", color: "Navy", hex: "#1E365E" },
    bottom: { name: "Navy Dress", color: "Navy", hex: "#1E365E" },
    shoes: { name: "Black Heels", color: "Black", hex: "#1A1A1A" }
  });
  assert.match(dressHeels.name, /Sheer Nude Hosiery/i);

  const casualLoafers = sockFor("male", "dinner", {
    top: { name: "Black Shirt", color: "Black", hex: "#1A1A1A" },
    bottom: { name: "Charcoal Tailored Trousers", color: "Charcoal", hex: "#3A3A3A" },
    shoes: { name: "Black Leather Loafers", color: "Black", hex: "#1A1A1A" }
  });
  assert.match(casualLoafers.name, /No-Show Socks/i);

  const formalLoafers = sockFor("male", "work", {
    top: { name: "White Dress Shirt", color: "White", hex: "#F5F1E8" },
    bottom: { name: "Navy Tailored Trousers", color: "Navy", hex: "#1E365E" },
    shoes: { name: "Brown Loafers", color: "Brown", hex: "#7A4A2B" }
  });
  assert.equal(formalLoafers.name, "Dress Socks");
  assert.equal(formalLoafers.color, "Navy");
});

test("model renderer draws dress silhouette only for dresses and escapes HTML safely", () => {
  const { parseInput } = divisa.DivisaParser;
  const { buildOutfit } = divisa.DivisaOutfits;
  const { modelSVG, flatLayHTML, itemListHTML, isDressName, esc } = divisa.DivisaModel;

  assert.equal(isDressName("Green Dress Shirt"), false);
  assert.equal(isDressName("Navy Dress"), true);
  assert.equal(isDressName("Evening Gown"), true);

  const maleLock = parseInput("green dress shirt", "male").locks;
  const maleOutfit = buildOutfit("male", "nightout", maleLock, 0);
  const maleSvg = modelSVG("male", maleOutfit);
  assert.match(maleSvg, /<svg/);
  assert.equal(maleSvg.includes("L132 140 L68 140"), false, "Male dress shirt must not render dress path");

  const femaleLock = parseInput("navy dress", "female").locks;
  const femaleOutfit = buildOutfit("female", "date", femaleLock, 0);
  const femaleSvg = modelSVG("female", femaleOutfit);
  assert.equal(femaleSvg.includes("L132 140 L68 140"), true, "Female dress must render dress silhouette");

  const flat = flatLayHTML(femaleOutfit);
  assert.equal(flat.includes(">BOTTOM<"), false, "Flat-lay should omit BOTTOM row when wearing a dress");
  const list = itemListHTML(femaleOutfit);
  assert.equal(list.includes(">BOTTOM<"), false, "Item list should omit BOTTOM row when wearing a dress");

  assert.equal(esc('<img src="x" onerror=\'alert(1)\'>'), "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;");
});

test("chat module enforces wedding-white guard and conversational replies", () => {
  const {
    isGreeting,
    isThanks,
    isDislike,
    colourQuestion,
    feedbackReason,
    weddingWhiteGuard
  } = divisa.DivisaChat;

  assert.equal(isGreeting("Hello there"), true);
  assert.equal(isThanks("Grazie!"), true);
  assert.equal(isDislike("I don't like these looks"), true);
  assert.equal(colourQuestion("What pairs with navy?"), "navy");
  assert.equal(feedbackReason("Too dressy for a bar"), "dressy");
  assert.equal(feedbackReason("Too dark overall"), "dark");

  // Male white dress shirt is the SOLE wedding-white exception
  assert.equal(
    weddingWhiteGuard(
      [{ name: "Dress Shirt", color: "White", slot: "top", aud: "unisex" }],
      ["wedding"],
      "male"
    ),
    null
  );

  // Female white dress at a wedding MUST be flagged
  const guardFemale = weddingWhiteGuard(
    [{ name: "Dress", color: "White", slot: "top", aud: "female" }],
    ["wedding"],
    "female"
  );
  assert.ok(guardFemale && /reserved for the bride/i.test(guardFemale.message));

  // Ivory/cream/champagne guest pieces at a wedding MUST also be flagged
  const guardIvory = weddingWhiteGuard(
    [{ name: "Trousers", color: "Ivory", slot: "bottom", aud: "unisex" }],
    ["wedding"],
    "male"
  );
  assert.ok(guardIvory && /reserved for the bride/i.test(guardIvory.message));

  // Non-wedding occasions allow white freely
  assert.equal(
    weddingWhiteGuard(
      [{ name: "Dress", color: "White", slot: "top", aud: "female" }],
      ["brunch"],
      "female"
    ),
    null
  );
});
