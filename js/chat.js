/* Divisa — conversational stylist logic (rule-based, not a live model).
 * Handles: greetings, thanks, colour questions (pairing guide),
 * dislike feedback ("I don't like these" -> ask what didn't work,
 * then pivot), and the wedding-white guard.
 * DOM rendering lives in main.js; this file owns the REPLY logic
 * so it can be tested without a browser. */
(function () {
  var COLOR_PAIRS = {
    "navy": "Navy pairs with white, brown leather, grey, and burgundy — keep shoes brown or black, not bright.",
    "black": "Black pairs with almost anything: white for contrast, charcoal for a soft all-dark look, burgundy or camel for warmth.",
    "white": "White pairs with navy, black, denim, and pastels — it lifts a dark outfit instantly.",
    "brown": "Brown pairs with navy, cream, olive, and white — brown leather shoes love navy trousers.",
    "burgundy": "Burgundy pairs with black, navy, charcoal, and cream — it warms up a dark outfit.",
    "green": "Green pairs with black, navy, white, and brown — dark green is the easiest green to wear out.",
    "grey": "Grey pairs with black, white, navy, and burgundy — charcoal is softer than pure black.",
    "charcoal": "Charcoal pairs with black, white, and burgundy — it softens an all-black look.",
    "red": "Red pairs with black, navy, and white — keep the rest of the outfit dark so red is the statement.",
    "camel": "Camel pairs with black, navy, white, and denim — it's a warm neutral, not a bright colour."
  };

  function isDislike(text) {
    return /don'?t like|not feeling|hate|don'?t love|not keen|ugly|bad/.test(text.toLowerCase());
  }
  function isGreeting(text) {
    return /^(hi|hello|hey|ciao|good (morning|evening|afternoon))\b/.test(text.toLowerCase().trim());
  }
  function isThanks(text) {
    return /thank|thanks|grazie|nice one|great/.test(text.toLowerCase());
  }
  function colourQuestion(text) {
    var m = text.toLowerCase().match(/what (goes|pairs) with (\w+)/);
    return m ? m[2] : null;
  }
  function feedbackReason(text) {
    var t = text.toLowerCase();
    if (/dressy|formal|too smart|too fancy/.test(t)) return "dressy";
    if (/dark|black|too much black/.test(t)) return "dark";
    if (/shoe|heel|trainer|sneaker|boot/.test(t)) return "shoes";
    if (/layer|jacket|blazer|coat/.test(t)) return "layer";
    if (/vibe|style|not me/.test(t)) return "vibe";
    return "general";
  }
  function dislikeReply() {
    return "Got it — tell me what didn't work and I'll pivot, not just re-serve the same looks. Was it too dressy, too dark, the shoes, the layers, or just the vibe?";
  }
  function feedbackReply(reason) {
    if (reason === "dressy") return "Too dressy — noted. I'll drop the formal layers and go more relaxed for the next options.";
    if (reason === "dark") return "Too dark — noted. I'll lighten the palette for the next options.";
    if (reason === "shoes") return "The shoes — what footwear do you actually own? Tell me (e.g. white sneakers, brown loafers) and I'll lock that in instead.";
    if (reason === "layer") return "The layers — what layer do you prefer? An overshirt, a bomber, a sweater, or no layer at all?";
    if (reason === "vibe") return "Not your vibe — fair. Tell me the vibe you do want (casual, smart, bold, minimal) and I'll rebuild around that.";
    return "Noted — I'll try a different direction for the next options.";
  }
  /* Wedding-white guard:
   * For weddings, NEVER propose or allow white for guests, unless it is
   * a male white dress shirt. Covers white, ivory, cream, and champagne.
   * A male white dress shirt locked for a wedding is allowed.
   * Any other white garment (dress, blouse, skirt, trousers, shoes, suit,
   * jacket, etc., or a female dress shirt) triggers the guard. */
  var WHITE_SHADES = ["white", "ivory", "cream", "champagne"];

  function isWhiteShade(colorName) {
    return WHITE_SHADES.indexOf(String(colorName || "").toLowerCase().trim()) !== -1;
  }

  function isWeddingWhiteViolation(item, gender) {
    if (!item) return false;
    var nameLower = String(item.name || "").toLowerCase().trim();
    var color = String(item.color || "").toLowerCase().trim();
    var hasWhiteColor = isWhiteShade(color);
    var hasWhiteInName = /(^|\s)(white|ivory|cream|champagne)($|\s)/.test(nameLower);
    if (!hasWhiteColor && !hasWhiteInName) return false;
    // Sole exception: male white dress shirt.
    if (gender === "male" && (nameLower === "dress shirt" || nameLower === "white dress shirt")) {
      return false;
    }
    return true;
  }

  function weddingWhiteGuard(locks, occasions, gender) {
    if (!occasions || occasions.indexOf("wedding") === -1) return null;
    var bad = (locks || []).find(function (l) {
      return isWeddingWhiteViolation(l, gender);
    });
    if (!bad) return null;
    var pieceName = (bad.color ? bad.color + " " : "") + bad.name;
    return {
      item: bad,
      message: "Heads up: white at a wedding is reserved for the bride, so I won't build a guest outfit around a " +
        pieceName + ". Navy, emerald, and burgundy are elegant, wedding-safe alternatives — want me to switch it to navy?"
    };
  }

  window.DivisaChat = {
    COLOR_PAIRS: COLOR_PAIRS, isDislike: isDislike, isGreeting: isGreeting,
    isThanks: isThanks, colourQuestion: colourQuestion, feedbackReason: feedbackReason,
    dislikeReply: dislikeReply, feedbackReply: feedbackReply,
    isWhiteShade: isWhiteShade, isWeddingWhiteViolation: isWeddingWhiteViolation,
    weddingWhiteGuard: weddingWhiteGuard
  };
})();
