/* Divisa — chat parser.
 * Principles, in order:
 *  1. Longest-match first: garment phrases are tried longest-first
 *     and each accepted match CONSUMES its words, so "dress shirt"
 *     can never also match "dress" or "shirt".
 *  2. Gender filter: a gendered phrase is consumed whole, then
 *     dropped if it does not fit the selected gender — it must not
 *     leak a generic fallback (e.g. "crop top" for Male must not
 *     become a generic "Top").
 *  3. Colour barrier: a colour is only read from the text AFTER the
 *     previous consumed garment match ends and BEFORE this match
 *     starts. So "white sambas and a harrington" = White Sambas +
 *     plain Harrington, while "black dress shoes and a white dress
 *     shirt" keeps both colours. */
(function () {
  var COLORS = {
    "black": "#1A1A1A", "white": "#F5F1E8", "charcoal": "#3A3A3A",
    "navy": "#1E365E", "brown": "#7A4A2B", "burgundy": "#6B1F2A",
    "green": "#2E5A3A", "olive": "#5A5A2E", "khaki": "#C3B091",
    "red": "#A31621", "cream": "#F0E6CC", "ivory": "#FFFFF0",
    "champagne": "#F7E7CE", "grey": "#808080", "gray": "#808080",
    "blue": "#3A6EA5", "dark blue": "#1E365E", "light blue": "#A8C3DC",
    "tan": "#D2B48C", "camel": "#C19A6B", "pink": "#E8A0BF",
    "purple": "#5B2A86", "yellow": "#E3C878", "orange": "#D97A2B",
    "dark indigo": "#2B3A67", "indigo": "#3A3A6B", "beige": "#E8DCC3",
    "maroon": "#800000", "teal": "#2A7A7A", "sage": "#9CAF88"
  };
  var COLOR_NAMES = Object.keys(COLORS).sort(function (a, b) { return b.length - a.length; });

  function titleCase(s) {
    return String(s).split(" ").map(function (w) {
      return w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }).join(" ");
  }

  /* Build the garment list from categories + generic staples.
   * Slot: "top" | "outer" | "bottom" | "shoes". Dress is a top-slot
   * garment (it replaces top+bottom in the outfit builder). */
  function buildGarments() {
    var list = [], seen = {};
    function add(name, slot, category) {
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      list.push({
        name: titleCase(name), key: key, slot: slot, category: category,
        aud: window.DivisaGender.classifyAud(name)
      });
    }
    (window.DIVISA_CATEGORIES || []).forEach(function (cat) {
      var slot = cat.id === "TOP" ? "top" : cat.id === "OUTERWEAR" ? "outer" : cat.id === "BOTTOM" ? "bottom" : "shoes";
      cat.items.forEach(function (item) { add(item, slot, cat.id); });
    });
    (window.DIVISA_FEMALE_STAPLES || []).forEach(function (s) {
      var slot = s.category === "TOP" ? "top" : s.category === "BOTTOM" ? "bottom" : "shoes";
      add(s.name, slot, s.category);
    });
    // Generic staples users naturally type, mapped to the same slots.
    add("Dress Shirt", "top", "TOP");
    add("Short Sleeve T-Shirt", "top", "TOP");
    add("T-Shirt", "top", "TOP");
    add("Dress Shoes", "shoes", "FOOTWEAR");
    add("Dress Trousers", "bottom", "BOTTOM");
    add("Dress Pants", "bottom", "BOTTOM");
    add("Black Shoes", "shoes", "FOOTWEAR");
    add("Blazer", "outer", "OUTERWEAR");
    add("Sweater", "top", "TOP");
    add("Gown", "top", "TOP");
    add("Sneakers", "shoes", "FOOTWEAR");
    add("Shoes", "shoes", "FOOTWEAR");
    // Longest phrases first — this ordering IS the longest-match rule.
    list.sort(function (a, b) {
      var aw = a.key.split(" ").length, bw = b.key.split(" ").length;
      if (bw !== aw) return bw - aw;
      return b.key.length - a.key.length;
    });
    return list;
  }
  var GARMENTS = buildGarments();

  function findColor(segment) {
    var s = " " + segment.toLowerCase() + " ";
    var best = null;
    COLOR_NAMES.forEach(function (c) {
      var idx = s.lastIndexOf(" " + c + " ");
      if (idx >= 0 && (best === null || idx > best.idx)) best = { name: c, idx: idx };
    });
    return best ? best.name : null;
  }

  /* parseInput(text, gender) -> { locks, occasions }
   * locks: [{ name, slot, category, aud, color, colorHex }] */
  function parseInput(text, gender) {
    var raw = String(text || "");
    var lower = raw.toLowerCase();
    var consumed = []; // {start, end} ranges already claimed
    var matches = [];  // {garment, start, end}
    GARMENTS.forEach(function (g) {
      var idx = 0, pos;
      while ((pos = lower.indexOf(g.key, idx)) !== -1) {
        var end = pos + g.key.length;
        var overlaps = consumed.some(function (r) { return pos < r.end && end > r.start; });
        if (!overlaps) {
          consumed.push({ start: pos, end: end });
          matches.push({ garment: g, start: pos, end: end });
        }
        idx = end;
      }
    });
    // Sort by appearance, then apply the colour barrier + gender filter.
    matches.sort(function (a, b) { return a.start - b.start; });
    var locks = [];
    matches.forEach(function (m, i) {
      var prevEnd = i === 0 ? 0 : matches[i - 1].end;
      var segment = lower.slice(prevEnd, m.start);
      var color = findColor(segment);
      // Colour can also be part of the garment name itself, e.g.
      // "black shoes" — the word "black" is inside the match, not
      // in the segment before it, so fall back to the name prefix.
      if (!color) {
        for (var ci = 0; ci < COLOR_NAMES.length; ci++) {
          if (m.garment.key.indexOf(COLOR_NAMES[ci] + " ") === 0) { color = COLOR_NAMES[ci]; break; }
        }
      }
      // Gendered phrases were consumed whole; drop them, no fallback.
      if (!window.DivisaGender.audFits(gender, m.garment.aud)) return;
      // Avoid a duplicate slot lock from a second phrase for same slot,
      // except when the user explicitly locks two different pieces.
      if (locks.some(function (l) { return l.slot === m.garment.slot && l.name === m.garment.name; })) return;
      locks.push({
        name: m.garment.name, slot: m.garment.slot, category: m.garment.category,
        aud: m.garment.aud, color: color ? titleCase(color) : null,
        colorHex: color ? COLORS[color] : null
      });
    });

    var OCCASION_WORDS = [
      ["night out", "nightout"], ["club", "club"], ["dinner", "dinner"],
      ["family", "family"], ["date night", "date"], ["brunch", "brunch"],
      ["party", "party"], ["wedding", "wedding"], ["formal", "formal"],
      ["concert", "concert"], ["gig", "concert"], ["christening", "christening"],
      ["job interview", "interview"], ["interview", "interview"],
      ["work", "work"]
    ];
    var occasions = [];
    OCCASION_WORDS.forEach(function (pair) {
      if (lower.indexOf(pair[0]) !== -1 && occasions.indexOf(pair[1]) === -1) occasions.push(pair[1]);
    });
    return { locks: locks, occasions: occasions };
  }

  window.DivisaParser = {
    COLORS: COLORS, GARMENTS: GARMENTS, parseInput: parseInput, titleCase: titleCase
  };
})();
