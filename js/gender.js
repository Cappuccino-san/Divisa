/* Divisa — gender classification.
 * Every garment is tagged "male", "female", or "unisex".
 * Rule: a garment is gendered only if its name unambiguously belongs
 * to one gender's wardrobe. "Dress" as an adjective (dress shirt,
 * dress shoes, dress trousers) is NOT the gown, and stays unisex.
 * Shared staples (tees, jeans, sneakers, hoodies, etc.) are unisex. */
(function () {
  var FEMALE_ONLY = [
    "dress", "shirt dress", "jumpsuit", "skirt", "blouse", "camisole",
    "crop top", "leggings", "heels", "ballet flats", "flats",
    "stilettos", "pumps", "bolero", "wrap shawl", "gown"
  ];
  var MALE_ONLY = [
    "derby", "derbies", "brogue", "brogues", "oxford", "oxfords",
    "wingtip", "wingtips", "monk strap", "monk straps",
    "double monkstrap", "double monk strap", "blucher", "bluchers",
    "buck", "bucks", "gurkha pants", "gurkha shorts", "kilt", "kilts"
  ];

  function norm(s) { return String(s || "").toLowerCase().trim(); }

  /* classifyAud(name) -> "male" | "female" | "unisex" */
  function classifyAud(name) {
    var n = norm(name);
    // Adjective "dress" must not turn a shirt/shoe/trouser into a gown.
    if (/^dress (shirt|shoes|trousers|pants)$/.test(n)) return "unisex";
    // "Oxford shirt" is a shirt, not a male shoe.
    if (/oxford shirt/.test(n)) return "unisex";
    // Exact / suffix matches for female-only garments.
    for (var i = 0; i < FEMALE_ONLY.length; i++) {
      var f = FEMALE_ONLY[i];
      if (n === f || n.endsWith(" " + f) || n.indexOf(f + " ") === 0 || n.indexOf("-" + f) !== -1 || n.indexOf(" " + f + " ") !== -1) {
        // "dress" alone is the gown; "dress shirt" was handled above.
        if (f === "dress" && n !== "dress" && !n.endsWith(" dress")) continue;
        return "female";
      }
    }
    if (n === "dress" || n === "gown") return "female";
    for (var j = 0; j < MALE_ONLY.length; j++) {
      var m = MALE_ONLY[j];
      if (n === m || n.endsWith(" " + m) || n.indexOf(m + " ") === 0 || n.indexOf("-" + m) !== -1 || n.indexOf(m + "-") !== -1 || n.indexOf(" " + m + " ") !== -1) {
        return "male";
      }
    }
    return "unisex";
  }

  function audFits(gender, aud) {
    return aud === "unisex" || aud === gender;
  }

  function lockAud(lock) {
    if (lock && lock.aud) return lock.aud;
    return classifyAud(lock ? lock.name : "");
  }

  function filterLocksForGender(locks, gender) {
    return (locks || []).filter(function (l) {
      return audFits(gender, lockAud(l));
    });
  }

  window.DivisaGender = {
    FEMALE_ONLY: FEMALE_ONLY,
    MALE_ONLY: MALE_ONLY,
    classifyAud: classifyAud,
    audFits: audFits,
    lockAud: lockAud,
    filterLocksForGender: filterLocksForGender
  };
})();
