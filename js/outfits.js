/* Divisa — occasions, outfit templates, sock rules, outfit builder.
 * One card per occasion, three variants per occasion per gender.
 * Templates are pools aligned by variant index: variant 0 uses
 * index 0 of tops/bottoms/shoes/layers/finishings/notes, etc.
 * Blazers are deliberately NOT used for men's Dinner (overshirt /
 * bomber / sweater instead); they stay for Wedding, Formal, Work
 * and Job Interview. Female wedding layers are bolero / wrap, not
 * a men's tailored blazer. */
(function () {
  var OCCASIONS = [
    { id: "nightout", label: "Night Out" },
    { id: "club", label: "Club" },
    { id: "dinner", label: "Dinner" },
    { id: "family", label: "Family Gathering" },
    { id: "date", label: "Date Night" },
    { id: "brunch", label: "Brunch / Day Out" },
    { id: "party", label: "Party" },
    { id: "wedding", label: "Wedding" },
    { id: "formal", label: "Formal" },
    { id: "concert", label: "Concert / Gig" },
    { id: "christening", label: "Christening" },
    { id: "interview", label: "Job Interview" },
    { id: "work", label: "Work / Smart" }
  ];

  function I(name, color) {
    var hex = window.DivisaParser.COLORS[String(color || "black").toLowerCase()] || "#1A1A1A";
    return { name: name, color: color || "Black", hex: hex };
  }
  function P(tops, bottoms, shoes, layers, finishings, notes) {
    return { tops: tops, bottoms: bottoms, shoes: shoes, layers: layers, finishings: finishings, notes: notes };
  }

  /* ---------------- Male templates ---------------- */
  var MALE = {};
  MALE.nightout = P(
    [I("Black Short Sleeve T-Shirt", "Black"), I("White T-Shirt", "White"), I("Black Short Sleeve T-Shirt", "Black")],
    [I("Black Slim Jeans", "Black"), I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Chinos", "Navy")],
    [I("Black Chelsea Boots", "Black"), I("Black Leather Loafers", "Black"), I("Clean White Sneakers", "White")],
    [I("Open Black Overshirt", "Black"), I("Black Bomber Jacket", "Black"), I("Olive Overshirt", "Olive")],
    ["Black Watch", "Black Leather Belt", "Silver Chain"],
    ["Black on black keeps the night-out look sharp without trying too hard.", "Charcoal instead of pure black softens the all-dark look and stops the jeans merging into a dark club.", "White sneakers keep this relaxed — better for a bar-heavy night than a dress-code door."]
  );
  MALE.club = P(
    [I("Black Short Sleeve T-Shirt", "Black"), I("White T-Shirt", "White"), I("Black Polo Shirt", "Black")],
    [I("Black Slim Jeans", "Black"), I("Dark Indigo Jeans", "Dark Indigo"), I("Black Chinos", "Black")],
    [I("Black Chelsea Boots", "Black"), I("Black High-Top Sneakers", "Black"), I("Black Leather Sneakers", "Black")],
    [I("Open Black Overshirt", "Black"), I("Black Bomber Jacket", "Black"), I("Dark Indigo Denim Jacket", "Indigo")],
    ["Black Watch", "Black Belt", "No extra jewellery"],
    ["Slim dark layers read clean under club lighting.", "High-tops add energy without breaking the dark palette.", "Denim on denim works when the jacket is darker than the jeans."]
  );
  MALE.dinner = P(
    [I("Black Shirt", "Black"), I("Black Short Sleeve T-Shirt", "Black"), I("White Oxford Shirt", "White")],
    [I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Tailored Trousers", "Navy"), I("Black Chinos", "Black")],
    [I("Black Leather Loafers", "Black"), I("Brown Leather Loafers", "Brown"), I("Black Leather Loafers", "Black")],
    [I("Open Charcoal Overshirt", "Charcoal"), I("Navy Overshirt", "Navy"), I("Camel Crew-Neck Sweater", "Camel")],
    ["Black Watch", "Brown Leather Belt", "Black Leather Belt"],
    ["A blazer would read like a meeting, not a meal — an open overshirt keeps dinner relaxed.", "Navy works with brown leather; the warm shoe lifts the cool trousers.", "A crew-neck sweater over a shirt is dinner-smart without a jacket."]
  );
  MALE.family = P(
    [I("White Oxford Shirt", "White"), I("Blue Oxford Shirt", "Blue"), I("Green Dress Shirt", "Green")],
    [I("Navy Chinos", "Navy"), I("Charcoal Chinos", "Charcoal"), I("Khaki Chinos", "Khaki")],
    [I("Brown Leather Loafers", "Brown"), I("Black Leather Loafers", "Black"), I("Clean White Sneakers", "White")],
    [I("Navy Knit Sweater", "Navy"), I("Charcoal Cardigan", "Charcoal"), I("Olive Overshirt", "Olive")],
    ["Brown Leather Belt", "Black Watch", "No tie needed"],
    ["Family gatherings reward neat, not formal — a shirt and chinos is enough.", "A cardigan softens a shirt without a blazer.", "White sneakers keep a family day comfortable and still tidy."]
  );
  MALE.date = P(
    [I("Burgundy Sweater", "Burgundy"), I("Black Shirt", "Black"), I("White T-Shirt", "White")],
    [I("Dark Indigo Jeans", "Dark Indigo"), I("Charcoal Tailored Trousers", "Charcoal"), I("Black Slim Jeans", "Black")],
    [I("Brown Chelsea Boots", "Brown"), I("Black Chelsea Boots", "Black"), I("Black Leather Loafers", "Black")],
    [I("Navy Bomber Jacket", "Navy"), I("Black Leather Jacket", "Black"), I("Camel Overshirt", "Camel")],
    ["Black Watch", "Brown Leather Belt", "Subtle cologne, no extra layers"],
    ["Burgundy warms up black and reads intentional on a date.", "A leather jacket over a shirt is date-night classic.", "Camel over black is a soft, warm contrast."]
  );
  MALE.brunch = P(
    [I("White T-Shirt", "White"), I("Blue Linen Shirt", "Blue"), I("Striped Breton Sweater", "White")],
    [I("Light Blue Jeans", "Light Blue"), I("Khaki Chinos", "Khaki"), I("Navy Chinos", "Navy")],
    [I("Clean White Sneakers", "White"), I("Brown Loafers", "Brown"), I("White Canvas Sneakers", "White")],
    [I("Beige Overshirt", "Beige"), I("Navy Cardigan", "Navy"), I("Olive Bomber Jacket", "Olive")],
    ["Canvas Belt", "Brown Leather Belt", "Sunglasses"],
    ["Brunch is light and daytime — keep colours pale and layers open.", "Linen breathes and looks relaxed, not sloppy.", "White sneakers anchor a daytime look."]
  );
  MALE.party = P(
    [I("Black Short Sleeve T-Shirt", "Black"), I("Hawaiian Shirt", "Green"), I("White T-Shirt", "White")],
    [I("Black Slim Jeans", "Black"), I("Khaki Chinos", "Khaki"), I("Dark Indigo Jeans", "Dark Indigo")],
    [I("Black High-Top Sneakers", "Black"), I("Brown Loafers", "Brown"), I("Clean White Sneakers", "White")],
    [I("Open Black Overshirt", "Black"), I("Olive Bomber Jacket", "Olive"), I("Navy Denim Jacket", "Navy")],
    ["Black Watch", "No tie", "Fun socks are fine here"],
    ["Parties allow a louder top — keep the rest dark and simple.", "A patterned shirt needs plain trousers underneath.", "White sneakers keep a party look grounded."]
  );
  MALE.wedding = P(
    [I("White Dress Shirt", "White"), I("White Dress Shirt", "White"), I("Light Blue Dress Shirt", "Blue")],
    [I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Tailored Trousers", "Navy"), I("Grey Tailored Trousers", "Grey")],
    [I("Black Oxfords", "Black"), I("Black Derbies", "Black"), I("Brown Oxfords", "Brown")],
    [I("Navy Blazer", "Navy"), I("Charcoal Blazer", "Charcoal"), I("Grey Blazer", "Grey")],
    ["Silk Tie", "Black Belt", "Pocket Square"],
    ["A wedding guest should look polished, never brighter than the couple.", "Navy and charcoal are safe, elegant wedding colours.", "Brown shoes only with a lighter suit — keep the tie simple."]
  );
  MALE.formal = P(
    [I("White Dress Shirt", "White"), I("White Dress Shirt", "White"), I("White Dress Shirt", "White")],
    [I("Black Tailored Trousers", "Black"), I("Black Tailored Trousers", "Black"), I("Black Tailored Trousers", "Black")],
    [I("Black Oxfords", "Black"), I("Black Oxfords", "Black"), I("Black Derbies", "Black")],
    [I("Black Dinner Jacket", "Black"), I("Black Dinner Jacket", "Black"), I("Black Tuxedo Jacket", "Black")],
    ["Black Bow Tie", "Black Bow Tie", "Cufflinks"],
    ["Formal means black tie rules: dinner jacket, bow tie, polished Oxfords.", "Keep everything black and let the fit do the work.", "No brown shoes, no bright colours at black tie."]
  );
  MALE.concert = P(
    [I("Black Short Sleeve T-Shirt", "Black"), I("Black Hoodie", "Black"), I("White T-Shirt", "White")],
    [I("Black Slim Jeans", "Black"), I("Cargo Pants", "Khaki"), I("Dark Indigo Jeans", "Dark Indigo")],
    [I("Black High-Top Sneakers", "Black"), I("Black Boots", "Black"), I("Clean White Sneakers", "White")],
    [I("Black Leather Jacket", "Black"), I("Black Denim Jacket", "Black"), I("Olive Bomber Jacket", "Olive")],
    ["Black Belt", "Black Watch", "Earplugs, just in case"],
    ["Concerts are dark, loud and on your feet — dark, durable, comfortable.", "A hoodie under a jacket layers well for a long gig.", "White sneakers pop in a crowd without clashing."]
  );
  MALE.christening = P(
    [I("White Oxford Shirt", "White"), I("Light Blue Oxford Shirt", "Blue"), I("White Dress Shirt", "White")],
    [I("Navy Chinos", "Navy"), I("Grey Chinos", "Grey"), I("Charcoal Chinos", "Charcoal")],
    [I("Brown Loafers", "Brown"), I("Black Loafers", "Black"), I("Brown Derbies", "Brown")],
    [I("Navy Knit Sweater", "Navy"), I("Beige Cardigan", "Beige"), I("Light Grey Blazer", "Grey")],
    ["Brown Leather Belt", "No tie", "Soft colours for daytime church"],
    ["Christenings are soft daytime occasions — pale shirts, muted layers.", "A light blazer is acceptable here; a dark suit would be too much.", "Keep shoes polished but not flashy."]
  );
  MALE.interview = P(
    [I("White Dress Shirt", "White"), I("Light Blue Dress Shirt", "Blue"), I("White Oxford Shirt", "White")],
    [I("Navy Tailored Trousers", "Navy"), I("Charcoal Tailored Trousers", "Charcoal"), I("Grey Tailored Trousers", "Grey")],
    [I("Black Oxfords", "Black"), I("Black Derbies", "Black"), I("Brown Oxfords", "Brown")],
    [I("Navy Blazer", "Navy"), I("Charcoal Blazer", "Charcoal"), I("Navy Blazer", "Navy")],
    ["Simple Tie", "Black Belt", "Clean shoes, no scuffs"],
    ["Interview polish is one notch above the job's everyday dress.", "Navy blazer + white shirt is the safest interview combination.", "Polish matters more than fashion at an interview."]
  );
  MALE.work = P(
    [I("White Oxford Shirt", "White"), I("Blue Oxford Shirt", "Blue"), I("White Dress Shirt", "White")],
    [I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Tailored Trousers", "Navy"), I("Grey Tailored Trousers", "Grey")],
    [I("Black Oxfords", "Black"), I("Brown Oxfords", "Brown"), I("Black Derbies", "Black")],
    [I("Navy Blazer", "Navy"), I("Charcoal Cardigan", "Charcoal"), I("Grey Blazer", "Grey")],
    ["Black Belt", "Brown Leather Belt", "Leather Bag"],
    ["Work smart means tailored, repeatable, comfortable all day.", "A cardigan is a softer work layer than a blazer when the office is casual.", "Keep the palette navy, charcoal and white for work."]
  );

  /* ---------------- Female templates ---------------- */
  var FEMALE = {};
  FEMALE.nightout = P(
    [I("Black Top", "Black"), I("Black Dress", "Black"), I("Red Blouse", "Red")],
    [I("Black Slim Jeans", "Black"), I("Black Skirt", "Black"), I("Dark Indigo Jeans", "Dark Indigo")],
    [I("Black Block Heels", "Black"), I("Black Heels", "Black"), I("Black Ankle Boots", "Black")],
    [I("Black Cropped Jacket", "Black"), I("Black Bolero Jacket", "Black"), I("Olive Cropped Jacket", "Olive")],
    ["Simple Clutch", "Delicate Jewellery", "Black Belt"],
    ["Black on black is night-out reliable, with heels to lift it.", "A black dress needs only a cropped layer and a clutch.", "Red on dark denim is a confident night-out contrast."]
  );
  FEMALE.club = P(
    [I("Black Top", "Black"), I("Black Dress", "Black"), I("Red Top", "Red")],
    [I("Black Skirt", "Black"), I("Black Slim Jeans", "Black"), I("Black Skirt", "Black")],
    [I("Black Heels", "Black"), I("Black Block Heels", "Black"), I("Black Ankle Boots", "Black")],
    [I("Black Cropped Jacket", "Black"), I("Black Bolero Jacket", "Black"), I("Black Leather Jacket", "Black")],
    ["Simple Clutch", "Delicate Jewellery", "No bulky bag"],
    ["Club looks should move easily — a skirt and block heels do that.", "A cropped jacket keeps the silhouette, unlike a long coat.", "Leather adds edge without extra colour."]
  );
  FEMALE.dinner = P(
    [I("Black Blouse", "Black"), I("Navy Dress", "Navy"), I("White Blouse", "White")],
    [I("Charcoal Tailored Trousers", "Charcoal"), I("Black Skirt", "Black"), I("Navy Tailored Trousers", "Navy")],
    [I("Nude Block Heels", "Nude"), I("Black Block Heels", "Black"), I("Black Heels", "Black")],
    [I("Black Cardigan", "Black"), I("Black Cropped Jacket", "Black"), I("Navy Cropped Jacket", "Navy")],
    ["Simple Clutch", "Delicate Jewellery", "Black Belt"],
    ["Nude heels lengthen the leg and pair with any dress colour.", "A cardigan keeps dinner soft, not corporate.", "White blouse + navy trousers is dinner-clean."]
  );
  FEMALE.family = P(
    [I("White Blouse", "White"), I("Blue Blouse", "Blue"), I("Green Blouse", "Green")],
    [I("Navy Chinos", "Navy"), I("Charcoal Skirt", "Charcoal"), I("Khaki Chinos", "Khaki")],
    [I("Nude Flats", "Nude"), I("Black Flats", "Black"), I("White Sneakers", "White")],
    [I("Navy Cardigan", "Navy"), I("Beige Cardigan", "Beige"), I("Olive Cropped Jacket", "Olive")],
    ["Simple Tote", "Delicate Jewellery", "No heels needed"],
    ["Family days are about comfort that still looks put together.", "A cardigan is the family-gathering layer.", "Flats keep you comfortable all day."]
  );
  FEMALE.date = P(
    [I("Red Blouse", "Red"), I("Black Dress", "Black"), I("Burgundy Top", "Burgundy")],
    [I("Dark Indigo Jeans", "Dark Indigo"), I("Black Skirt", "Black"), I("Black Slim Jeans", "Black")],
    [I("Black Heels", "Black"), I("Nude Heels", "Nude"), I("Black Block Heels", "Black")],
    [I("Burgundy Cropped Jacket", "Burgundy"), I("Black Bolero Jacket", "Black"), I("Black Cropped Jacket", "Black")],
    ["Simple Clutch", "Delicate Jewellery", "Red Lip, if you like"],
    ["Red is a date-night statement — keep the rest dark.", "Nude heels with a black dress lengthen the leg.", "Burgundy on black is warm, not loud."]
  );
  FEMALE.brunch = P(
    [I("White Blouse", "White"), I("Blue Linen Top", "Blue"), I("White Top", "White")],
    [I("Light Blue Jeans", "Light Blue"), I("White Skirt", "White"), I("Khaki Chinos", "Khaki")],
    [I("White Sneakers", "White"), I("Nude Flats", "Nude"), I("Brown Loafers", "Brown")],
    [I("Beige Cardigan", "Beige"), I("Navy Cardigan", "Navy"), I("Olive Cropped Jacket", "Olive")],
    ["Simple Tote", "Sunglasses", "Delicate Jewellery"],
    ["Brunch is light — pale colours, soft layers, comfortable shoes.", "A white skirt with a blue top is daytime fresh.", "Loafers are brunch-smart without heels."]
  );
  FEMALE.party = P(
    [I("Red Top", "Red"), I("Black Dress", "Black"), I("White Top", "White")],
    [I("Black Skirt", "Black"), I("Black Slim Jeans", "Black"), I("Dark Indigo Jeans", "Dark Indigo")],
    [I("Black Heels", "Black"), I("Nude Heels", "Nude"), I("White Sneakers", "White")],
    [I("Black Cropped Jacket", "Black"), I("Black Bolero Jacket", "Black"), I("Olive Cropped Jacket", "Olive")],
    ["Simple Clutch", "Delicate Jewellery", "Fun earrings"],
    ["Parties allow a bolder top — keep bottom and shoes simple.", "A black dress is a party safety net.", "White sneakers make a party look danceable."]
  );
  FEMALE.wedding = P(
    [I("Navy Dress", "Navy"), I("Emerald Dress", "Green"), I("Burgundy Dress", "Burgundy")],
    [I("Navy Tailored Trousers", "Navy"), I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Skirt", "Navy")],
    [I("Nude Block Heels", "Nude"), I("Black Block Heels", "Black"), I("Nude Heels", "Nude")],
    [I("Black Cropped Bolero Jacket", "Black"), I("Navy Bolero Jacket", "Navy"), I("Wrap Shawl", "Burgundy")],
    ["Simple Clutch", "Delicate Jewellery", "No white, no cream"],
    ["Wedding guests: navy, emerald and burgundy are elegant and safe — white is for the bride.", "A bolero, not a men's blazer, is the wedding layer.", "Nude heels work with any wedding-dress colour."]
  );
  FEMALE.formal = P(
    [I("Black Dress", "Black"), I("Navy Dress", "Navy"), I("Black Gown", "Black")],
    [I("Black Tailored Trousers", "Black"), I("Navy Tailored Trousers", "Navy"), I("Black Tailored Trousers", "Black")],
    [I("Black Heels", "Black"), I("Nude Heels", "Nude"), I("Black Heels", "Black")],
    [I("Black Bolero Jacket", "Black"), I("Navy Wrap Shawl", "Navy"), I("Black Cropped Jacket", "Black")],
    ["Simple Clutch", "Delicate Jewellery", "Evening Bag"],
    ["Formal means long, dark, elegant — no bright party colours.", "A wrap shawl is the formal layer.", "Heels should be polished and comfortable enough for the evening."]
  );
  FEMALE.concert = P(
    [I("Black Top", "Black"), I("Black Hoodie", "Black"), I("White Top", "White")],
    [I("Black Slim Jeans", "Black"), I("Cargo Pants", "Khaki"), I("Dark Indigo Jeans", "Dark Indigo")],
    [I("Black Ankle Boots", "Black"), I("Black Boots", "Black"), I("White Sneakers", "White")],
    [I("Black Leather Jacket", "Black"), I("Black Denim Jacket", "Black"), I("Olive Cropped Jacket", "Olive")],
    ["Crossbody Bag", "No bulky bag", "Black Belt"],
    ["Concerts need durable, dark, comfortable clothes.", "Boots beat heels for standing all night.", "A crossbody bag keeps hands free."]
  );
  FEMALE.christening = P(
    [I("White Blouse", "White"), I("Pastel Dress", "Pink"), I("White Dress", "White")],
    [I("White Skirt", "White"), I("Pastel Skirt", "Pink"), I("Navy Skirt", "Navy")],
    [I("Nude Flats", "Nude"), I("Nude Block Heels", "Nude"), I("Black Flats", "Black")],
    [I("Beige Cardigan", "Beige"), I("White Bolero Jacket", "White"), I("Navy Cardigan", "Navy")],
    ["Simple Tote", "Delicate Jewellery", "Soft colours for daytime church"],
    ["Christenings are soft and daytime — pastel, white, navy, no black-heavy looks.", "A bolero or cardigan is church-appropriate.", "Flats are kind for a long family day."]
  );
  FEMALE.interview = P(
    [I("White Blouse", "White"), I("Light Blue Blouse", "Blue"), I("White Dress Shirt", "White")],
    [I("Navy Tailored Trousers", "Navy"), I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Skirt", "Navy")],
    [I("Black Block Heels", "Black"), I("Black Flats", "Black"), I("Nude Block Heels", "Nude")],
    [I("Navy Blazer", "Navy"), I("Charcoal Blazer", "Charcoal"), I("Navy Cropped Jacket", "Navy")],
    ["Structured Tote", "Delicate Jewellery", "Clean, polished shoes"],
    ["Interview polish is one notch above the job's everyday dress.", "A blazer here is professional, not party — keep it tailored.", "Block heels are interview-smart and walkable."]
  );
  FEMALE.work = P(
    [I("White Blouse", "White"), I("Blue Blouse", "Blue"), I("Black Top", "Black")],
    [I("Charcoal Tailored Trousers", "Charcoal"), I("Navy Tailored Trousers", "Navy"), I("Charcoal Skirt", "Charcoal")],
    [I("Black Block Heels", "Black"), I("Black Flats", "Black"), I("Nude Block Heels", "Nude")],
    [I("Navy Blazer", "Navy"), I("Charcoal Cardigan", "Charcoal"), I("Grey Cropped Jacket", "Grey")],
    ["Structured Tote", "Delicate Jewellery", "Leather Bag"],
    ["Work smart: tailored, repeatable, comfortable all day.", "A cardigan is a softer work layer when the office is casual.", "Keep the palette navy, charcoal and white for work."]
  );

  /* ---------------- Sock rules ---------------- */
  function sockFor(gender, occasionId, outfit) {
    var shoes = (outfit.shoes.name || "").toLowerCase();
    var bottom = (outfit.bottom ? outfit.bottom.name || "" : "").toLowerCase();
    var bottomColor = outfit.bottom ? outfit.bottom.color : "Bare";
    var bottomHex = outfit.bottom ? outfit.bottom.hex : "#E8DCC3";
    var isFormal = ["wedding", "formal", "work", "interview"].indexOf(occasionId) !== -1;
    var topLower = outfit.top.name.toLowerCase().trim();
    var isDress = topLower === "dress" || topLower === "gown" || topLower.endsWith(" dress") || topLower.endsWith(" gown");
    if (/sandals|flip flops|slides/.test(shoes)) return { name: "No Socks — Bare Foot", color: "Bare", hex: "#E8DCC3", rule: "Sandals are barefoot by design." };
    if (gender === "female" && (isDress || /skirt/.test(bottom)) && /heels|flats/.test(shoes)) return { name: "Sheer Nude Hosiery", color: "Nude", hex: "#D6C2A3", rule: "Heels with a dress or skirt get sheer nude hosiery, not socks." };
    if (gender === "female" && /heels/.test(shoes) && /trousers|jeans|chinos/.test(bottom)) return { name: "No Socks — Bare Ankle", color: "Bare", hex: "#E8DCC3", rule: "Heels with trousers get a bare ankle." };
    if (gender === "female" && /boots/.test(shoes) && /skirt|dress/.test(bottom + " " + topLower)) return { name: "Opaque Tights", color: "Black", hex: "#1A1A1A", rule: "Boots with a skirt get opaque tights." };
    if (/loafers/.test(shoes)) {
      if (isFormal) return { name: "Dress Socks", color: bottomColor, hex: bottomHex, rule: "Dress socks match the trousers, not the shoes — never white with tailoring." };
      return { name: "No-Show Socks", color: "Invisible", hex: "#E8DCC3", rule: "Loafers in casual contexts get invisible no-show socks." };
    }
    if (/boots/.test(shoes)) return { name: "Crew Socks", color: bottomColor, hex: bottomHex, rule: "Boots get crew socks toned to the trousers." };
    if (/sneakers|trainers/.test(shoes)) {
      var c = outfit.shoes.color === "White" ? "White" : outfit.shoes.color;
      return { name: "Ankle Socks", color: c, hex: outfit.shoes.hex, rule: "Sneakers get low ankle socks matched to the shoe colour; white socks only with sneakers." };
    }
    // Dress shoes and everything else: match the trousers.
    return { name: "Dress Socks", color: bottomColor, hex: bottomHex, rule: "Dress socks match the trousers, not the shoes — never white with tailoring." };
  }

  /* ---------------- Builder ---------------- */
  function buildOutfit(gender, occasionId, locks, variant) {
    var pool = (gender === "male" ? MALE : FEMALE)[occasionId] || (gender === "male" ? MALE.nightout : FEMALE.nightout);
    var v = Math.max(0, Math.min(2, variant || 0));
    var outfit = {
      top: pool.tops[v], bottom: pool.bottoms[v], shoes: pool.shoes[v],
      layer: pool.layers[v], finishing: pool.finishings[v], note: pool.notes[v]
    };
    // Locked pieces override, with the builder safety net: a stale
    // opposite-gender lock can never be suggested, listed or drawn.
    (locks || []).forEach(function (lock) {
      if (!window.DivisaGender.audFits(gender, lock.aud)) return;
      var item = { name: lock.name, color: lock.color || "Black", hex: lock.colorHex || "#1A1A1A" };
      if (lock.slot === "top") outfit.top = item;
      else if (lock.slot === "bottom") outfit.bottom = item;
      else if (lock.slot === "shoes") outfit.shoes = item;
      else if (lock.slot === "outer") outfit.layer = item;
    });
    outfit.socks = sockFor(gender, occasionId, outfit);
    // A dress replaces bottom: keep the bottom slot for the dress name
    // in flat-lay, but the model draws a dress silhouette (see model.js).
    return outfit;
  }

  window.DivisaOutfits = {
    OCCASIONS: OCCASIONS, MALE: MALE, FEMALE: FEMALE,
    sockFor: sockFor, buildOutfit: buildOutfit
  };
})();
