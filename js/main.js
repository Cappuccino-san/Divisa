/* Divisa — page wiring. Runs only in a browser.
 * State is session-only by design: gender, occasions, locks and
 * favourites live in memory and reset on reload / Start over. */
(function () {
  if (typeof document === "undefined") return;
  document.addEventListener("DOMContentLoaded", function () {
    var state = {
      gender: "male",
      occasions: ["nightout"],
      locks: [],
      favourites: new Set(),
      awaitingFeedback: false,
      pendingWeddingSwitch: null,
      carouselIndex: {}, // occasionId -> current variant index
      viewMode: {}      // occasionId -> "model" | "flat"
    };
    var $ = function (id) { return document.getElementById(id); };
    var messagesEl = $("messages"), inputEl = $("chat-input");

    function timeNow() {
      return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }
    function esc(s) { return window.DivisaModel.esc(s); }

    /* ---------- Anchor praise copy by slot ---------- */
    function anchorPraise(locks) {
      if (!locks || !locks.length) return "A solid anchor piece stays constant while everything around it shifts.";
      var slots = locks.map(function (l) { return l.slot; });
      if (slots.indexOf("shoes") !== -1 && slots.indexOf("top") !== -1) {
        return "Locking in your top and shoes sets both the tone and the finish — I'll style the trousers and layers to match.";
      }
      if (slots.indexOf("shoes") !== -1) {
        return "Footwear anchors the whole silhouette — it dictates the sock rule and keeps the look grounded.";
      }
      if (slots.indexOf("bottom") !== -1) {
        return "Trousers set the foundation — getting the cut and colour right makes choosing the top and shoes effortless.";
      }
      if (slots.indexOf("outer") !== -1) {
        return "A statement layer defines the silhouette — I'll build clean, balanced pieces underneath.";
      }
      var firstName = locks[0].name.toLowerCase();
      if (/dress|gown/.test(firstName)) {
        return "A dress is an effortless one-piece anchor — I'll pair the right layers, shoes, and hosiery for every occasion.";
      }
      return "A top is the easiest anchor there is — it stays the constant, and I move the formality up or down with everything around it.";
    }

    /* ---------- Gender + occasions ---------- */
    function renderGender() {
      document.querySelectorAll(".gender-card").forEach(function (btn) {
        var active = btn.dataset.gender === state.gender;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderChips(); renderLibrary(); renderStatus(); renderAnchors();
    }
    function setGender(g) {
      state.gender = g;
      state.pendingWeddingSwitch = null;
      // Purge ALL opposite-gender locks
      state.locks = window.DivisaGender.filterLocksForGender(state.locks, g);
      state.carouselIndex = {};
      renderGender();
      if (state.locks.length) {
        buildOutfits();
      } else {
        $("outfit-grid").innerHTML = "";
      }
    }
    function renderStatus() {
      var lockText = state.locks.length ? state.locks.map(function (l) { return (l.color ? l.color + " " : "") + l.name; }).join(" + ") : "No key piece yet";
      var occText = state.occasions.map(function (id) {
        var o = window.DivisaOutfits.OCCASIONS.find(function (x) { return x.id === id; });
        return o ? o.label : id;
      }).join(", ");
      $("stylist-status").textContent = "Styling for " + (state.gender === "male" ? "Male" : "Female") + " · " + lockText + " · " + occText;
    }
    function renderAnchors() {
      var bar = $("key-pieces");
      if (!state.locks.length) {
        bar.innerHTML = '<span class="muted">No key piece yet — tell me what you want to wear.</span>';
        return;
      }
      bar.innerHTML = state.locks.map(function (l, i) {
        var label = (l.color ? l.color + " " : "") + l.name;
        return '<button class="anchor" data-idx="' + i + '" aria-label="Remove ' + esc(label) + '">' + esc(label) + ' ×</button>';
      }).join("");
      bar.querySelectorAll(".anchor").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.locks.splice(Number(btn.dataset.idx), 1);
          renderAnchors(); renderStatus();
          if (state.locks.length) {
            buildOutfits();
          } else {
            $("outfit-grid").innerHTML = "";
          }
        });
      });
    }
    function renderOccasions() {
      var row = $("occasion-row");
      row.innerHTML = window.DivisaOutfits.OCCASIONS.map(function (o) {
        var active = state.occasions.indexOf(o.id) !== -1;
        return '<button class="pill' + (active ? ' active' : '') + '" data-occ="' + o.id + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(o.label) + '</button>';
      }).join("");
      row.querySelectorAll(".pill").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.dataset.occ;
          var i = state.occasions.indexOf(id);
          var adding = (i === -1);
          if (adding) {
            // Guard against wedding white if user adds wedding while holding forbidden white item
            if (id === "wedding") {
              var violation = state.locks.find(function (l) {
                return window.DivisaChat.isWeddingWhiteViolation(l, state.gender);
              });
              if (violation) {
                state.pendingWeddingSwitch = { piece: violation };
                var guardResult = window.DivisaChat.weddingWhiteGuard([violation], ["wedding"], state.gender);
                var guardMsg = guardResult ? guardResult.message : "Heads up: white at a wedding is reserved for the bride. Would you like to switch to navy?";
                var chipsHtml = '<div class="wedding-actions">' +
                  '<button class="wedding-chip primary" data-wedding-act="navy">Switch to Navy</button>' +
                  '<button class="wedding-chip" data-wedding-act="another">Pick another colour</button>' +
                  '</div>';
                botSay(esc(guardMsg) + chipsHtml);
                return;
              }
            }
            state.occasions.push(id);
          } else if (state.occasions.length > 1) {
            state.occasions.splice(i, 1);
          }
          renderOccasions(); renderStatus();
          if (state.locks.length) buildOutfits();
        });
      });
    }

    /* ---------- Example chips (gender-specific) ---------- */
    var EXAMPLES = {
      male: ["Black short sleeve t-shirt — club, dinner & family", "Black shirt and black shoes for dinner", "Navy blazer for a wedding", "Burgundy sweater for date night"],
      female: ["Black short sleeve t-shirt — club, dinner & family", "Black shirt and black shoes for dinner", "Navy dress for a wedding", "Red blouse for date night"]
    };
    function renderChips() {
      var wrap = $("example-chips");
      wrap.innerHTML = '<div class="chips-label">Try an example — ' + (state.gender === "male" ? "Male" : "Female") + '</div>' +
        EXAMPLES[state.gender].map(function (ex) { return '<button class="chip">' + esc(ex) + '</button>'; }).join("");
      wrap.querySelectorAll(".chip").forEach(function (btn) {
        btn.addEventListener("click", function () { handleUserText(btn.textContent); });
      });
      inputEl.placeholder = state.gender === "male"
        ? "e.g. I want to wear my black short sleeve t-shirt to the club…"
        : "e.g. I want to wear my navy dress to a wedding…";
    }

    /* ---------- Wardrobe library (Option A: 301 total catalogue) ---------- */
    function renderLibrary() {
      var lib = $("library");
      var totalCatalogue = 0, totalShown = 0;
      lib.innerHTML = window.DIVISA_CATEGORIES.map(function (cat) {
        var catStaples = (window.DIVISA_FEMALE_STAPLES || []).filter(function (s) { return s.category === cat.id; });
        var catTotal = cat.items.length + catStaples.length;
        totalCatalogue += catTotal;

        var availableItems = cat.items.map(function (name) {
          return { name: name, aud: window.DivisaGender.classifyAud(name) };
        }).filter(function (it) { return window.DivisaGender.audFits(state.gender, it.aud); });

        if (state.gender === "female") {
          catStaples.forEach(function (s) {
            availableItems.push({ name: s.name, aud: "female" });
          });
        }
        totalShown += availableItems.length;

        return '<div class="cat-box"><button class="cat-head" aria-expanded="false">' +
          '<span>' + cat.label + '</span><span class="cat-count">' + availableItems.length + ' of ' + catTotal + ' items · ' + (state.gender === "male" ? "Male" : "Female") + '</span></button>' +
          '<div class="cat-panel" hidden>' + availableItems.map(function (it) {
            return '<button class="cat-item">' + esc(it.name) + '</button>';
          }).join("") + '</div></div>';
      }).join("");

      $("library-total").textContent = totalCatalogue + " items in total catalogue (288 Twelve70 + 13 female staples) — " +
        totalShown + " items available for " + (state.gender === "male" ? "Male (288 items)" : "Female (" + totalShown + " items: " + (totalShown - 13) + " Twelve70 + 13 staples)") + ".";

      lib.querySelectorAll(".cat-head").forEach(function (head) {
        head.addEventListener("click", function () {
          var panel = head.nextElementSibling;
          var open = panel.hidden;
          panel.hidden = !open;
          head.setAttribute("aria-expanded", open ? "true" : "false");
        });
      });
      lib.querySelectorAll(".cat-item").forEach(function (btn) {
        btn.addEventListener("click", function () { handleUserText("I want to wear a " + btn.textContent); });
      });
    }

    /* ---------- Chat thread ---------- */
    function addMsg(role, html, wide) {
      var turn = document.createElement("div");
      turn.className = "turn " + role + (wide ? " wide" : "");
      var avatar = role === "bot" ? '<div class="avatar">D</div>' : '';
      turn.innerHTML = avatar + '<div class="bubble-col"><div class="bubble">' + html + '</div>' +
        '<div class="meta">' + (role === "bot" ? "Divisa" : "You") + ' · ' + timeNow() + '</div></div>';
      messagesEl.appendChild(turn);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return turn;
    }
    function showTyping() {
      var t = document.createElement("div");
      t.className = "turn bot typing-turn";
      t.innerHTML = '<div class="avatar">D</div><div class="bubble-col"><div class="bubble typing">Divisa is typing<span class="dots">…</span></div></div>';
      messagesEl.appendChild(t);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return t;
    }
    function botSay(html, wide, delay) {
      var typing = showTyping();
      setTimeout(function () {
        typing.remove();
        addMsg("bot", html, wide);
      }, delay || 650);
    }

    // Delegate wedding confirmation chips in chat bubbles
    messagesEl.addEventListener("click", function (e) {
      var chip = e.target.closest(".wedding-chip");
      if (chip) {
        var act = chip.dataset.weddingAct;
        if (act === "navy") handleUserText("yes");
        else if (act === "another") handleUserText("pick another colour");
      }
    });

    /* ---------- Outfit cards: carousel + model/flat-lay ---------- */
    function outfitCardHTML(gender, occasion, outfit, variant, totalVariants) {
      var favKey = occasion.id + ":" + variant;
      var isFav = state.favourites.has(favKey);
      var fav = isFav ? "♥" : "♡";
      var activeView = state.viewMode[occasion.id] || "model";
      var isDress = window.DivisaModel.isDressName(outfit.top ? outfit.top.name : "");

      var modelHtml = '<div class="model-panel"' + (activeView === "model" ? '' : ' hidden') + '>' +
        window.DivisaModel.modelSVG(gender, outfit) +
        '<div class="model-caption">On the model: ' +
        (isDress
          ? [outfit.top.name, outfit.layer.name, outfit.shoes.name].map(esc).join(' · ')
          : [outfit.top.name, outfit.layer.name, outfit.bottom.name, outfit.shoes.name].map(esc).join(' · ')) +
        '</div></div>';

      var flatHtml = '<div class="flatlay"' + (activeView === "flat" ? '' : ' hidden') + '>' +
        window.DivisaModel.flatLayHTML(outfit) + '</div>';

      var paletteList = isDress
        ? [outfit.top, outfit.shoes, outfit.layer, outfit.socks]
        : [outfit.top, outfit.bottom, outfit.shoes, outfit.layer, outfit.socks];

      var paletteHtml = '<div class="palette">Palette: ' + paletteList.map(function (it) {
        return '<span class="palette-swatch"><span class="dot" style="background:' + it.hex + '"></span> ' + esc(it.color) + '</span>';
      }).join("") + '</div>';

      return '<article class="outfit-card" data-occ="' + occasion.id + '" data-variant="' + variant + '">' +
        '<header class="card-head"><div><div class="card-kicker">Complete look · Option ' + (variant + 1) + ' of ' + totalVariants + '</div>' +
        '<h3>' + esc(occasion.label) + '</h3></div>' +
        '<button class="fav" data-fav="' + favKey + '" aria-label="Favourite ' + esc(occasion.label) + ' option ' + (variant + 1) + '" aria-pressed="' + (isFav ? 'true' : 'false') + '">' + fav + '</button></header>' +
        '<div class="view-toggle">' +
        '<button class="view-btn' + (activeView === 'model' ? ' active' : '') + '" data-view="model" aria-pressed="' + (activeView === 'model' ? 'true' : 'false') + '">On the model</button>' +
        '<button class="view-btn' + (activeView === 'flat' ? ' active' : '') + '" data-view="flat" aria-pressed="' + (activeView === 'flat' ? 'true' : 'false') + '">Flat lay</button>' +
        '</div>' +
        modelHtml + flatHtml +
        '<div class="item-list">' + window.DivisaModel.itemListHTML(outfit) + '</div>' +
        paletteHtml +
        '<p class="why"><strong>Why it works:</strong> ' + esc(outfit.note) + ' ' + esc(outfit.socks.rule) + '</p>' +
        '<div class="card-actions"><button class="another" data-occ="' + occasion.id + '">Another option</button>' +
        '<button class="prev" data-occ="' + occasion.id + '">‹ Previous</button>' +
        '<button class="next" data-occ="' + occasion.id + '">Next ›</button>' +
        '<span class="dots">' + [0, 1, 2].map(function (i) { return '<span class="dot' + (i === variant ? ' on' : '') + '"></span>'; }).join("") + '</span></div>' +
        '</article>';
    }

    function buildOutfits() {
      if (!state.locks.length) return;
      var grid = $("outfit-grid");
      grid.innerHTML = '<div class="generating"><h3>Generating Outfits</h3><p>Building looks around your key pieces…</p></div>';
      setTimeout(function () {
        grid.innerHTML = "";
        state.occasions.forEach(function (occId) {
          var occasion = window.DivisaOutfits.OCCASIONS.find(function (o) { return o.id === occId; });
          var variant = state.carouselIndex[occId] || 0;
          var outfit = window.DivisaOutfits.buildOutfit(state.gender, occId, state.locks, variant);
          var wrap = document.createElement("div");
          wrap.innerHTML = outfitCardHTML(state.gender, occasion, outfit, variant, 3);
          grid.appendChild(wrap.firstChild);
        });
      }, 500);
    }

    function rebuildOne(occId) {
      var card = document.querySelector('.outfit-card[data-occ="' + occId + '"]');
      if (!card) return;
      var occasion = window.DivisaOutfits.OCCASIONS.find(function (o) { return o.id === occId; });
      var variant = state.carouselIndex[occId] || 0;
      var outfit = window.DivisaOutfits.buildOutfit(state.gender, occId, state.locks, variant);
      var wrap = document.createElement("div");
      wrap.innerHTML = outfitCardHTML(state.gender, occasion, outfit, variant, 3);
      card.replaceWith(wrap.firstChild);
    }

    // Event delegation on #outfit-grid — resolves listener accumulation permanently
    $("outfit-grid").addEventListener("click", function (e) {
      var target = e.target;
      var viewBtn = target.closest(".view-btn");
      if (viewBtn) {
        var card = viewBtn.closest(".outfit-card");
        var occId = card.dataset.occ;
        var view = viewBtn.dataset.view;
        state.viewMode[occId] = view;
        card.querySelectorAll(".view-btn").forEach(function (b) {
          var active = b === viewBtn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        var model = card.querySelector(".model-panel");
        var flat = card.querySelector(".flatlay");
        if (view === "model") {
          model.hidden = false;
          flat.hidden = true;
        } else {
          model.hidden = true;
          flat.hidden = false;
        }
        return;
      }
      var favBtn = target.closest(".fav");
      if (favBtn) {
        var key = favBtn.dataset.fav;
        if (state.favourites.has(key)) state.favourites.delete(key);
        else state.favourites.add(key);
        var isFav = state.favourites.has(key);
        favBtn.textContent = isFav ? "♥" : "♡";
        favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
        return;
      }
      var anotherBtn = target.closest(".another");
      if (anotherBtn) {
        var occId = anotherBtn.dataset.occ;
        state.carouselIndex[occId] = ((state.carouselIndex[occId] || 0) + 1) % 3;
        rebuildOne(occId);
        return;
      }
      var prevBtn = target.closest(".prev");
      if (prevBtn) {
        var occId = prevBtn.dataset.occ;
        state.carouselIndex[occId] = ((state.carouselIndex[occId] || 0) + 2) % 3;
        rebuildOne(occId);
        return;
      }
      var nextBtn = target.closest(".next");
      if (nextBtn) {
        var occId = nextBtn.dataset.occ;
        state.carouselIndex[occId] = ((state.carouselIndex[occId] || 0) + 1) % 3;
        rebuildOne(occId);
        return;
      }
    });

    /* ---------- Message handling ---------- */
    function handleUserText(text) {
      var clean = String(text || "").trim();
      if (!clean) return;
      addMsg("user", esc(clean));
      inputEl.value = "";
      var Chat = window.DivisaChat;

      // Handle wedding white confirmation (affirmative reply or switch chip)
      if (state.pendingWeddingSwitch) {
        var lowerClean = clean.toLowerCase();
        if (/^(yes|sure|navy|switch to navy|switch|yeah|yep|ok|okay)\b/.test(lowerClean) || lowerClean === "switch to navy") {
          var pendingPiece = state.pendingWeddingSwitch.piece;
          state.pendingWeddingSwitch = null;
          var replacement = {
            name: (/dress|gown/.test(pendingPiece.name.toLowerCase()) ? "Dress" : pendingPiece.name),
            slot: pendingPiece.slot,
            category: pendingPiece.category,
            aud: pendingPiece.aud,
            color: "Navy",
            colorHex: "#1E365E"
          };
          state.locks = state.locks.filter(function (l) { return l.slot !== replacement.slot; });
          state.locks.push(replacement);
          if (state.occasions.indexOf("wedding") === -1) {
            state.occasions = ["wedding"];
          }
          renderOccasions(); renderAnchors(); renderStatus();
          botSay("Switched to <strong>Navy " + esc(replacement.name) + "</strong> — elegant, polished, and wedding-safe. Here's how I've built your wedding look:", true);
          setTimeout(buildOutfits, 650);
          return;
        }
        if (/^(pick another colour|another colour|different colour|pick another)\b/.test(lowerClean) || lowerClean === "pick another colour") {
          state.pendingWeddingSwitch = null;
          botSay("No problem! For weddings, rich darks like navy, emerald, burgundy, or charcoal work wonderfully without competing with the bride. Tell me the colour and piece you'd like to wear.");
          return;
        }
      }

      // Handle dislike feedback flow
      if (state.awaitingFeedback) {
        state.awaitingFeedback = false;
        var parsedReplacement = window.DivisaParser.parseInput(clean, state.gender);
        if (parsedReplacement.locks.length) {
          // User named specific replacement garment(s)
          parsedReplacement.locks.forEach(function (lock) {
            state.locks = state.locks.filter(function (l) { return l.slot !== lock.slot; });
            state.locks.push(lock);
          });
          renderAnchors(); renderStatus();
          var swapNames = parsedReplacement.locks.map(function (l) { return (l.color ? l.color + " " : "") + l.name; }).join(" + ");
          botSay("Got it — swapping in <strong>" + esc(swapNames) + "</strong>. Rebuilding your looks around that now:", true);
          setTimeout(buildOutfits, 650);
          return;
        }
        var reason = Chat.feedbackReason(clean);
        botSay(esc(Chat.feedbackReply(reason)));
        if (reason === "dressy" || reason === "dark" || reason === "vibe") {
          state.occasions.forEach(function (id) { state.carouselIndex[id] = ((state.carouselIndex[id] || 0) + 1) % 3; });
          if (state.locks.length) setTimeout(buildOutfits, 700);
        }
        return;
      }

      if (Chat.isDislike(clean)) {
        state.awaitingFeedback = true;
        botSay(esc(Chat.dislikeReply()));
        return;
      }
      if (Chat.isGreeting(clean)) { botSay("Ciao! Tell me the piece you want to wear and where you're headed — I'll build outfits around it."); return; }
      if (Chat.isThanks(clean)) { botSay("Anytime! Tell me another piece or occasion whenever you're ready."); return; }
      var cq = Chat.colourQuestion(clean);
      if (cq && Chat.COLOR_PAIRS[cq]) { botSay(esc(Chat.COLOR_PAIRS[cq])); return; }

      var parsed = window.DivisaParser.parseInput(clean, state.gender);
      var targetOccasions = parsed.occasions.length ? parsed.occasions : state.occasions;
      var isWedding = targetOccasions.indexOf("wedding") !== -1;

      // Check for wedding white violation BEFORE committing any lock
      if (isWedding) {
        var weddingViolation = parsed.locks.find(function (l) {
          return Chat.isWeddingWhiteViolation(l, state.gender);
        });
        if (weddingViolation) {
          state.pendingWeddingSwitch = { piece: weddingViolation };
          if (parsed.occasions.length) {
            state.occasions = window.DivisaOutfits.OCCASIONS.filter(function (o) { return parsed.occasions.indexOf(o.id) !== -1; }).map(function (o) { return o.id; });
            renderOccasions();
          }
          var guardResult = Chat.weddingWhiteGuard([weddingViolation], ["wedding"], state.gender);
          var guardMsg = guardResult ? guardResult.message : "Heads up: white at a wedding is reserved for the bride. Would you like to switch to navy?";
          var chipsHtml = '<div class="wedding-actions">' +
            '<button class="wedding-chip primary" data-wedding-act="navy">Switch to Navy</button>' +
            '<button class="wedding-chip" data-wedding-act="another">Pick another colour</button>' +
            '</div>';
          botSay(esc(guardMsg) + chipsHtml);
          return;
        }
      }

      // Merge new locks, replacing any same-slot lock
      parsed.locks.forEach(function (lock) {
        state.locks = state.locks.filter(function (l) { return l.slot !== lock.slot; });
        state.locks.push(lock);
      });
      if (parsed.occasions.length) {
        state.occasions = window.DivisaOutfits.OCCASIONS.filter(function (o) { return parsed.occasions.indexOf(o.id) !== -1; }).map(function (o) { return o.id; });
        renderOccasions();
      }
      renderAnchors(); renderStatus();

      if (!state.locks.length) {
        botSay("Tell me a piece to build around — for example, \"black short sleeve t-shirt\" or \"navy dress\" — and an occasion, and I'll lock it in.");
        return;
      }
      var occLabels = state.occasions.map(function (id) {
        var o = window.DivisaOutfits.OCCASIONS.find(function (x) { return x.id === id; });
        return o ? o.label : id;
      }).join(", ");
      var lockNames = state.locks.map(function (l) { return (l.color ? l.color + " " : "") + l.name; }).join(" + ");
      var praise = anchorPraise(state.locks);
      botSay("Got it — locking in <strong>" + esc(lockNames) + "</strong>. " + praise + " Here's how I'd build " + esc(occLabels) + " around it:", true);
      setTimeout(buildOutfits, 650);
    }

    /* ---------- Wire static controls ---------- */
    document.querySelectorAll(".gender-card").forEach(function (btn) {
      btn.addEventListener("click", function () { setGender(btn.dataset.gender); });
    });
    $("send-btn").addEventListener("click", function () { handleUserText(inputEl.value); });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleUserText(inputEl.value); }
    });
    $("start-over").addEventListener("click", function () {
      state.locks = []; state.occasions = ["nightout"]; state.favourites = new Set(); state.carouselIndex = {}; state.pendingWeddingSwitch = null;
      renderOccasions(); renderAnchors(); renderStatus(); $("outfit-grid").innerHTML = "";
      addMsg("bot", "Fresh start — Night Out is selected. Tell me what you want to wear.");
    });

    /* ---------- Init ---------- */
    renderGender(); renderOccasions();
    addMsg("bot", "Ciao — I'm your Divisa stylist.");
    addMsg("bot", "Pick Male or Female above, then tell me the piece you <em>have</em> to wear and where you're headed.");
    addMsg("bot", "I'll keep that piece in <em>every</em> outfit and change the trousers, shoes, layers and accessories to fit each occasion. Add a second anchor anytime — \"and black shoes\" works too.");
  });
})();
