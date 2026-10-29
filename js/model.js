/* Divisa — illustrated model figure + flat-lay tiles.
 * This is an ILLUSTRATED figure, not a photograph or photo try-on.
 * Colours are filled from the outfit items so the model actually
 * wears the outfit, in colour, not just a generic silhouette.
 * Male figure: short hair. Female figure: longer hair. A dress
 * (top name contains "dress" or "gown") draws a dress silhouette
 * instead of separate top + trousers. */
(function () {
  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function shadeChip(item) {
    return '<span class="shade"><span class="dot" style="background:' + item.hex + '"></span>' + esc(item.color) + ' ' + item.hex + '</span>';
  }
  function isDressName(name) {
    var n = String(name || "").toLowerCase().trim();
    // Ends with " dress"/" gown" (e.g. "Navy Dress"), or exactly that word.
    // "Dress Shirt", "Dress Shoes", "Dress Trousers" are NOT dresses.
    return n === "dress" || n === "gown" || n.endsWith(" dress") || n.endsWith(" gown");
  }
  function modelSVG(gender, outfit) {
    var top = outfit.top.hex, layer = outfit.layer.hex, bottom = outfit.bottom.hex,
        shoes = outfit.shoes.hex, skin = "#E8C39A";
    var isDress = isDressName(outfit.top.name);
    var hair = gender === "male"
      ? '<ellipse cx="100" cy="28" rx="18" ry="10" fill="#2B2B2B"/>'
      : '<ellipse cx="100" cy="30" rx="22" ry="22" fill="#2B2B2B"/><rect x="76" y="28" width="8" height="34" rx="4" fill="#2B2B2B"/><rect x="116" y="28" width="8" height="34" rx="4" fill="#2B2B2B"/>';
    var torso = isDress
      ? '<path d="M78 62 L88 52 L112 52 L122 62 L132 140 L68 140 Z" fill="' + top + '" stroke="#222" stroke-width="1.5"/>'
      : '<rect x="72" y="52" width="56" height="62" rx="8" fill="' + top + '" stroke="#222" stroke-width="1.5"/>';
    var legs = isDress ? '' :
      '<rect x="78" y="114" width="20" height="62" fill="' + bottom + '" stroke="#222" stroke-width="1.5"/>' +
      '<rect x="102" y="114" width="20" height="62" fill="' + bottom + '" stroke="#222" stroke-width="1.5"/>';
    var layerSvg = '<path d="M66 54 L78 52 L78 140 L62 140 Z" fill="' + layer + '" stroke="#222" stroke-width="1.5" opacity="0.95"/>' +
      '<path d="M134 54 L122 52 L122 140 L138 140 Z" fill="' + layer + '" stroke="#222" stroke-width="1.5" opacity="0.95"/>';
    return '<svg viewBox="0 0 200 210" role="img" aria-label="Model wearing the outfit">' +
      hair +
      '<circle cx="100" cy="42" r="16" fill="' + skin + '" stroke="#222" stroke-width="1.5"/>' +
      torso + layerSvg + legs +
      '<rect x="76" y="176" width="24" height="12" rx="4" fill="' + shoes + '" stroke="#222" stroke-width="1.5"/>' +
      '<rect x="100" y="176" width="24" height="12" rx="4" fill="' + shoes + '" stroke="#222" stroke-width="1.5"/>' +
      '</svg>';
  }
  function flatLayHTML(outfit) {
    var rows = [
      ["LAYER", outfit.layer], ["TOP", outfit.top], ["BOTTOM", outfit.bottom],
      ["SHOES", outfit.shoes], ["SOCKS", { name: outfit.socks.name, color: outfit.socks.color, hex: outfit.socks.hex }]
    ];
    // Dress replaces bottom visually: show dress once, not dress + trousers.
    if (isDressName(outfit.top.name)) {
      rows = [["LAYER", outfit.layer], ["TOP", outfit.top], ["SHOES", outfit.shoes], ["SOCKS", { name: outfit.socks.name, color: outfit.socks.color, hex: outfit.socks.hex }]];
    }
    return rows.map(function (r) {
      return '<div class="flat-row"><div class="flat-stage">' + esc(r[1].name.charAt(0)) + '</div>' +
        '<div class="flat-meta"><span class="flat-cat">' + r[0] + '</span>' +
        '<strong>' + esc(r[1].name) + '</strong>' + shadeChip(r[1]) + '</div></div>';
    }).join("");
  }
  function itemListHTML(outfit) {
    var isDress = isDressName(outfit.top ? outfit.top.name : "");
    var rows = [
      ["TOP", outfit.top]
    ];
    if (!isDress && outfit.bottom) {
      rows.push(["BOTTOM", outfit.bottom]);
    }
    rows.push(
      ["FOOTWEAR", outfit.shoes],
      ["FOOTWEAR · SOCKS", { name: outfit.socks.name, color: outfit.socks.color, hex: outfit.socks.hex }],
      ["OUTERWEAR", outfit.layer],
      ["FINISHING TOUCH", { name: outfit.finishing, color: "", hex: "#888888" }]
    );
    return rows.map(function (r) {
      return '<div class="item-row"><span>' + r[0] + '</span><strong>' + esc(r[1].name) +
        (r[1].color ? ' ' + shadeChip(r[1]) : '') + '</strong></div>';
    }).join("");
  }
  window.DivisaModel = {
    modelSVG: modelSVG, flatLayHTML: flatLayHTML, itemListHTML: itemListHTML,
    shadeChip: shadeChip, isDressName: isDressName, esc: esc
  };
})();
