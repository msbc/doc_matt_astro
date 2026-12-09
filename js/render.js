/* =====================================================================
   render.js — reads the page's data (window.PAGE) and builds the page.

   You shouldn't need to edit this file to change TEXT — edit the matching
   file in data/ (e.g. data/about.js) instead. Edit this file to add a new
   section TYPE.

   Page data shape (data/<page>.js sets  window.PAGE = { ... };):
   {
     "title": "Research",                // the page's big heading (h1)
     "kicker": "Sector 02",              // small label above the heading (optional)
     "intro": "One or two sentences.",   // text under the heading (optional)
     "image": "rotate",                  // "rotate", or one name from SITE.images
     "home": false,                      // true only on index.html (big hero)
     "portrait": { "src", "alt", "full" }, // ("full" = bigger picture shown on click) a headshot between the heading panel's bar and its text (optional)
     "sections": [ { "id", "label", "type", "intro", "items" | "paragraphs" } ]
   }

   Section types: text, cards, timeline, stats, pubs  (see BUILDERS below)

   Inside any text you can write:
     [link text](https://example.com)   → a link
     *some words*                       → italics
   ===================================================================== */
(function () {
  "use strict";
  var Site = (window.Site = window.Site || {});
  var SITE = window.SITE || {};

  /* ---------------- Small helpers ---------------- */

  // el("p", { class: "x" }, [children]) → <p class="x">children</p>
  // Text is always added as plain text (never as HTML), so it's safe.
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value);
    });
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) return;
      node.append(child); // strings become text, elements are inserted
    });
    return node;
  }

  // Fill `node` with the result of the latest run of a GitHub Actions workflow. Uses the public,
  // unauthenticated API (60 requests/hour per visitor), so the answer is cached for 5 minutes.
  // On any failure the node keeps its fallback text.
  function showCiStatus(node, ci) {
    var fallback = node.textContent;
    var url = "https://api.github.com/repos/" + ci.repo + "/actions/workflows/" + ci.workflow +
      "/runs?per_page=1" + (ci.branch ? "&branch=" + encodeURIComponent(ci.branch) : "");
    var key = "ci:" + url;

    function show(run) {
      if (!run) { node.textContent = fallback; return; }
      if (run.status !== "completed") node.textContent = "Checks running …";
      else if (run.conclusion === "success") node.textContent = "Checks passing ✓";
      else if (run.conclusion === "failure" || run.conclusion === "timed_out") node.textContent = "Checks failing ✗";
      else node.textContent = fallback;
    }

    try {
      var cached = JSON.parse(sessionStorage.getItem(key));
      if (cached && Date.now() - cached.t < 5 * 60 * 1000) { show(cached.run); return; }
    } catch (e) {}

    node.textContent = "Checking…";
    fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var run = (data.workflow_runs || [])[0] || null;
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), run: run && { status: run.status, conclusion: run.conclusion } })); } catch (e) {}
        show(run);
      })
      .catch(function () { show(null); });
  }

  // Only allow ordinary web, email, and relative links (blocks "javascript:" etc.).
  function safeUrl(url) {
    var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url);
    if (scheme && ["http", "https", "mailto"].indexOf(scheme[1].toLowerCase()) === -1) return "#";
    return url;
  }

  // Turn "[text](url)" and "*text*" into links and italics; everything else stays plain text.
  var INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*([^*]+)\*/g;
  function inline(text) {
    text = String(text);
    var frag = document.createDocumentFragment();
    var last = 0, match;
    INLINE.lastIndex = 0;
    while ((match = INLINE.exec(text)) !== null) {
      frag.append(text.slice(last, match.index));
      if (match[1]) frag.append(el("a", { href: safeUrl(match[2]), text: match[1] }));
      else frag.append(el("em", { text: match[3] }));
      last = match.index + match[0].length;
    }
    frag.append(text.slice(last));
    return frag;
  }

  // "Galaxy Evolution" → "galaxy-evolution" (used when a section has no "id").
  function slug(text) {
    return String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Draw the PSF star into every .psf span (the wordmark's "dot").
  function drawPsfMarks(params) {
    document.querySelectorAll(".psf").forEach(function (span) {
      span.textContent = "";
      span.append(Site.psfStar(params));
      span.classList.add("psf--drawn");
    });
  }

  /* ---------------- Section builders ----------------
     Each one takes a section object from the page data and returns an element. */

  var BUILDERS = {
    // "paragraphs": ["First paragraph.", "Second paragraph."]
    text: function (sec) {
      var box = el("div", { class: "prose" });
      (sec.paragraphs || []).forEach(function (p) { box.append(el("p", null, [inline(p)])); });
      return box;
    },

    // "items": [{ "title", "text", "meta", "href", "tags": [], "before", "after", "gain" }]
    cards: function (sec) {
      var list = el("ul", { class: "cards" });
      (sec.items || []).forEach(function (item) {
        var title = item.href
          ? el("a", { class: "card-link", href: safeUrl(item.href), text: item.title })
          : item.title;
        var card = el("article", { class: "card" }, [
          item.meta ? el("p", { class: "meta", text: item.meta }) : null,
          el("h3", null, [title]),
          item.before || item.after ? speedup(item) : null,
          item.text ? el("p", null, [inline(item.text)]) : null,
          item.tags ? el("ul", { class: "tags" },
            item.tags.map(function (t) { return el("li", { text: t }); })) : null,
        ]);
        list.append(el("li", null, [card]));
      });
      return list;
    },

    // "items": [{ "when", "title", "where", "text" }]
    timeline: function (sec) {
      var list = el("ol", { class: "timeline" });
      (sec.items || []).forEach(function (item) {
        list.append(el("li", null, [
          item.when ? el("p", { class: "meta", text: item.when }) : null,
          el("h3", { text: item.title }),
          item.where ? el("p", { class: "meta", text: item.where }) : null,
          item.text ? el("p", null, [inline(item.text)]) : null,
        ]));
      });
      return list;
    },

    // "items": [{ "label", "value", "note", "ci" }]
    // "ci": { "repo", "workflow", "branch" } makes the value live: it shows the result of that
    // GitHub Actions workflow's latest run. "value" stays as the fallback (no JavaScript, offline).
    stats: function (sec) {
      var list = el("dl", { class: "readouts" });
      (sec.items || []).forEach(function (item) {
        var value = el("span", { class: "readout-value", text: item.value });
        if (item.ci) showCiStatus(value, item.ci);
        list.append(el("div", { class: "readout" }, [
          el("dt", { text: item.label }),
          el("dd", null, [
            value,
            item.note ? el("span", { class: "readout-note" }, [inline(item.note)]) : null,
          ]),
        ]));
      });
      return list;
    },

    // "items": [{ "authors", "year", "title", "venue", "scix", "arxiv", "doi", "url" }]
    pubs: function (sec) {
      var wrap = el("div");
      var items = sec.items || [];
      var list = el("ol", { class: "pubs" });

      items.forEach(function (pub) {
        var links = [];
        if (pub.scix)  links.push(["SciX", /^https?:/.test(pub.scix) ? pub.scix : "https://scixplorer.org/abs/" + pub.scix + "/abstract"]);
        if (pub.arxiv) links.push(["arXiv", "https://arxiv.org/abs/" + pub.arxiv]);
        if (pub.doi)   links.push(["DOI", "https://doi.org/" + pub.doi]);
        if (pub.url)   links.push(["Link", pub.url]);

        var li = el("li", { class: "pub" }, [
          el("span", { class: "pub-year", text: pub.year }),
          el("div", null, [
            el("p", { class: "pub-title" }, [inline(pub.title || "")]),
            el("p", { class: "pub-authors" }, [boldOwner(pub.authors || "")]),
            pub.venue ? el("p", { class: "pub-venue", text: pub.venue }) : null,
            links.length ? el("ul", { class: "pub-links" }, links.map(function (l) {
              return el("li", null, [el("a", { href: safeUrl(l[1]), text: l[0] })]);
            })) : null,
          ]),
        ]);
        if (isFirstAuthor(pub.authors || "")) li.setAttribute("data-first", "");
        list.append(li);
      });

      // Filter buttons: All / First author.
      var count = el("p", { class: "pub-count meta", role: "status" });
      var allBtn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "true", text: "All" });
      var firstBtn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false", text: "First author" });
      function apply(firstOnly) {
        var shown = 0;
        list.querySelectorAll(".pub").forEach(function (li) {
          var show = !firstOnly || li.hasAttribute("data-first");
          li.hidden = !show;
          if (show) shown++;
        });
        allBtn.setAttribute("aria-pressed", String(!firstOnly));
        firstBtn.setAttribute("aria-pressed", String(firstOnly));
        count.textContent = "Showing " + shown + " of " + items.length;
      }
      allBtn.addEventListener("click", function () { apply(false); });
      firstBtn.addEventListener("click", function () { apply(true); });
      apply(false);

      wrap.append(el("div", { class: "pub-filter", role: "group", "aria-label": "Filter " + sec.label }, [allBtn, firstBtn, count]), list);
      return wrap;
    },
  };

  // Before → after readout for case-study cards.
  function speedup(item) {
    return el("dl", { class: "speedup" }, [
      el("dt", { text: "Before" }), el("dd", { text: item.before || "—" }),
      el("dt", { text: "After" }), el("dd", { text: item.after || "—" }),
      item.gain ? el("dd", { class: "gain", text: item.gain }) : null,
    ]);
  }

  // Your name variants from SITE.owner.pubNames.
  function ownerNames() {
    return (SITE.owner && SITE.owner.pubNames) || [];
  }
  function isFirstAuthor(authors) {
    return ownerNames().some(function (n) { return authors.trim().indexOf(n) === 0; });
  }
  // Bold every occurrence of your name in an author list.
  function boldOwner(authors) {
    var frag = document.createDocumentFragment();
    var rest = authors;
    while (rest) {
      var hit = null;
      ownerNames().forEach(function (n) {
        var i = rest.indexOf(n);
        if (i !== -1 && (!hit || i < hit.i)) hit = { i: i, n: n };
      });
      if (!hit) { frag.append(rest); break; }
      frag.append(rest.slice(0, hit.i), el("strong", { text: hit.n }));
      rest = rest.slice(hit.i + hit.n.length);
    }
    return frag;
  }

  /* ---------------- Page pieces ---------------- */

  // Which photo this page shows: a fixed name, or "rotate" = a weighted
  // random pick from SITE.rotation (see Site.pickImage below).
  function pickImageName(page) {
    if (page.image && page.image !== "rotate") return page.image;
    return Site.pickImage() || Object.keys(SITE.images || {})[0];
  }

  // Weighted random pick from SITE.rotation, used on every page view and by
  // rotator.js's timer. Each entry is "name" or { name, weight } (default 1).
  // A photo is also made less likely if its OBJECT was shown recently:
  // SITE.rotationDecay[0] scales the object shown last, [1] the one before,
  // and so on; older ones count in full. Photos that share an `object` in
  // SITE.images (e.g. two views of the Carina Nebula) are held back too, but
  // one decay step more mildly than the photo that was actually shown.
  var memHistory = []; // used when localStorage is blocked
  function readHistory() {
    try {
      var h = JSON.parse(localStorage.getItem("imageHistory"));
      if (Array.isArray(h)) return h;
    } catch (e) {}
    return memHistory;
  }
  function writeHistory(h) {
    memHistory = h;
    try { localStorage.setItem("imageHistory", JSON.stringify(h)); } catch (e) {}
  }
  function objectOf(name) {
    var image = (SITE.images || {})[name];
    return (image && image.object) || name;
  }

  Site.pickImage = function () {
    var entries = (SITE.rotation || []).map(function (e) {
      return typeof e === "string" ? { name: e, weight: 1 } : { name: e.name, weight: e.weight == null ? 1 : e.weight };
    });
    if (!entries.length) return null;
    var decay = SITE.rotationDecay || [];
    var history = readHistory();
    // history holds one photo name per object, most recent first.
    var weights = entries.map(function (e) {
      var obj = objectOf(e.name);
      var i = history.findIndex(function (h) { return objectOf(h) === obj; });
      if (i < 0) return e.weight;
      if (history[i] !== e.name) i++; // a sibling: one step milder
      return e.weight * (i < decay.length ? decay[i] : 1);
    });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    if (total <= 0) { // decay ruled everything out (e.g. one object): use plain weights
      weights = entries.map(function (e) { return e.weight; });
      total = weights.reduce(function (a, b) { return a + b; }, 0);
    }
    var pick = entries.length - 1;
    if (total > 0) {
      var r = Math.random() * total;
      for (var k = 0; k < entries.length; k++) {
        r -= weights[k];
        if (r < 0) { pick = k; break; }
      }
    } else {
      pick = Math.floor(Math.random() * entries.length);
    }
    var name = entries[pick].name;
    var obj = objectOf(name);
    writeHistory([name].concat(history.filter(function (h) { return objectOf(h) !== obj; })).slice(0, decay.length));
    return name;
  };

  // Where the bright placeholder stars sit (x/y in %, size in rem), one set per starfield.
  var STAR_SETS = [
    [ { x: 16, y: 30, s: 9 }, { x: 70, y: 20, s: 5 }, { x: 54, y: 72, s: 7 }, { x: 88, y: 58, s: 4 }, { x: 34, y: 84, s: 3.5 } ],
    [ { x: 78, y: 28, s: 8 }, { x: 22, y: 18, s: 4.5 }, { x: 40, y: 62, s: 6 }, { x: 92, y: 80, s: 5 }, { x: 8, y: 70, s: 3.5 } ],
    [ { x: 58, y: 24, s: 10 }, { x: 12, y: 46, s: 5 }, { x: 84, y: 70, s: 6 }, { x: 30, y: 16, s: 3.5 }, { x: 70, y: 90, s: 4 } ],
  ];

  // One full-size photo layer: a real image, or a placeholder starfield.
  function mediaLayer(image) {
    var layer = el("div", { class: "viewscreen-layer" });
    if (image.src && !(image.ladder && image.ladder.length)) {
      console.warn("Image \"" + image.title + "\" has a src but no ladder (see js/images.js); showing a placeholder.");
    }
    if (image.src && image.ladder && image.ladder.length) {
      // Size ladder from tools/make_sizes.py: <src>_2pow<nn>.jpg, each [nn, real pixel width].
      var rungs = image.ladder.map(function (r) {
        return { url: image.src + "_2pow" + String(r[0]).padStart(2, "0") + ".jpg", width: r[1] };
      });
      // Fallback <img src> for browsers without srcset: the smallest rung that is at least ~1000px.
      var fallback = rungs.filter(function (r) { return r.width >= 1000; })[0] || rungs[rungs.length - 1];
      layer.append(el("picture", { class: "viewscreen-media" }, [
        el("img", {
          src: fallback.url,
          srcset: rungs.map(function (r) { return r.url + " " + r.width + "w"; }).join(", "),
          sizes: "(max-width: 45em) 100vw, 80vw",
          alt: image.alt || "",
          decoding: "async",
        }),
      ]));
    } else {
      // Placeholder: CSS starfield plus a few bright stars with this telescope's PSF.
      var variant = image.starfield || 1;
      layer.append(el("div", { class: "starfield starfield--" + variant, "aria-hidden": "true" }));
      var params = Site.psfParams(image.psf);
      STAR_SETS[(variant - 1) % STAR_SETS.length].forEach(function (star) {
        var span = el("span", {
          class: "field-star", "aria-hidden": "true",
          style: "left:" + star.x + "%;top:" + star.y + "%;width:" + star.s + "rem;height:" + star.s + "rem",
        });
        span.append(Site.psfStar(params));
        layer.append(span);
      });
    }
    return layer;
  }

  // Page backdrop: the current photo, blurred and veiled, fixed behind everything
  // outside the header. It is blurred, so a small rung is plenty.
  function backdropUrl(image) {
    if (!image || !image.src) return null;
    if (!(image.ladder && image.ladder.length)) return null;
    var r = image.ladder.filter(function (x) { return x[1] >= 800; })[0] || image.ladder[image.ladder.length - 1];
    return image.src + "_2pow" + String(r[0]).padStart(2, "0") + ".jpg";
  }

  Site.showBackdrop = function (name) {
    var url = backdropUrl((SITE.images || {})[name]);
    var box = document.querySelector(".page-backdrop");
    if (!box) {
      box = el("div", { class: "page-backdrop", "aria-hidden": "true" });
      document.body.prepend(box);
    }
    var old = box.querySelectorAll(".page-backdrop-layer");
    if (url) {
      var layer = el("div", { class: "page-backdrop-layer is-entering" }, [el("img", { src: url, alt: "", decoding: "async" })]);
      box.append(layer);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { layer.classList.remove("is-entering"); });
      });
    }
    setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 1500);
  };

  // The visible credit line for an image.
  function creditContent(image) {
    var text = "Source: " + (image.credit || "unknown") + (image.license ? " · " + image.license : "");
    return image.sourceUrl ? el("a", { href: safeUrl(image.sourceUrl), text: text }) : text;
  }

  // Switch the viewscreen to another image from SITE.images (used by rotator.js).
  // The new photo fades in over the old one; the logo's star changes to match.
  Site.showImage = function (name) {
    var image = (SITE.images || {})[name];
    var screen = document.querySelector(".viewscreen");
    if (!image || !screen) return;
    var old = screen.querySelectorAll(".viewscreen-layer");
    var layer = mediaLayer(image);
    layer.classList.add("is-entering");
    // Insert just above the current photo (later in the page = drawn on top).
    if (old.length) old[old.length - 1].after(layer);
    else screen.prepend(layer);
    // Two animation frames: let the browser draw it transparent first, then fade it in.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { layer.classList.remove("is-entering"); });
    });
    setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 1500);
    var credit = screen.querySelector(".credit");
    credit.textContent = "";
    credit.append(creditContent(image));
    drawPsfMarks(Site.psfParams(image.psf));
    Site.showBackdrop(name);
    Site.imageName = name;
  };

  // The framed space photo (or placeholder) at the top of the page.
  // The headshot. With "full" set, clicking it opens the uncropped picture in a pop-up
  // (a native <dialog>: Esc, the Close button, or a click anywhere closes it). Without
  // dialog support the link just opens the picture itself.
  function portraitLink(p) {
    var img = el("img", { class: "portrait", src: p.src, alt: p.alt || "" });
    if (!p.full) return img;
    var link = el("a", { class: "portrait-link", href: safeUrl(p.full), title: "Click to enlarge" }, [img]);
    var dialog = null;
    link.addEventListener("click", function (event) {
      if (!window.HTMLDialogElement) return; // fall back to following the link
      event.preventDefault();
      if (!dialog) {
        dialog = el("dialog", { class: "lightbox", "aria-label": "Photo" }, [
          el("img", { src: safeUrl(p.full), alt: p.alt || "" }),
          el("button", { class: "lightbox-close", type: "button", text: "Close" }),
        ]);
        dialog.addEventListener("click", function () { dialog.close(); }); // anywhere, even the backdrop
        document.body.append(dialog);
      }
      dialog.showModal();
    });
    return link;
  }

  function viewscreen(page, image) {
    var isHome = !!page.home;
    var screen = el("div", { class: "viewscreen" + (isHome ? " viewscreen--hero" : "") });
    screen.append(mediaLayer(image));

    // Text panel on the photo. The home page's heading is the big wordmark.
    var heading;
    if (isHome) {
      var wm = SITE.wordmark || { before: "Doc", after: "Matt Astro" };
      heading = el("h1", null, [
        wm.before,
        el("span", { class: "sr-only", text: "." }),
        el("span", { class: "psf", "aria-hidden": "true" }),
        " " + wm.after,
      ]);
    } else {
      heading = el("h1", { text: page.title });
    }
    var words = [
      page.kicker ? el("p", { class: "kicker", text: page.kicker }) : null,
      heading,
      page.intro ? el("p", null, [inline(page.intro)]) : null,
    ];
    if (page.portrait) {
      // Optional headshot between the panel's colored bar and its text.
      screen.append(el("div", { class: "viewscreen-panel viewscreen-panel--portrait dark-island" }, [
        portraitLink(page.portrait),
        el("div", null, words),
      ]));
    } else {
      screen.append(el("div", { class: "viewscreen-panel dark-island" }, words));
    }

    // Top strip: image credit (rotator.js adds its pause button here too).
    screen.append(el("div", { class: "viewscreen-top" }, [
      el("p", { class: "credit dark-island" }, [creditContent(image)]),
    ]));

    return screen;
  }

  function renderSection(sec, index) {
    var id = sec.id || slug(sec.label || "section-" + (index + 1));
    var code = String(index + 1).padStart(2, "0"); // 1 → "01"
    var builder = BUILDERS[sec.type];
    if (!builder) {
      throw new Error('Section "' + (sec.label || id) + '" has unknown type "' + sec.type +
        '". Use one of: ' + Object.keys(BUILDERS).join(", ") + ".");
    }
    return el("section", {
      class: "section section--" + sec.type,
      id: id,
      "data-label": sec.label || id,
      "data-code": code,
      "aria-labelledby": id + "-title",
    }, [
      el("header", { class: "section-head" }, [
        el("span", { class: "section-code", "aria-hidden": "true", text: code }),
        el("h2", { id: id + "-title", text: sec.label }),
      ]),
      sec.intro ? el("p", { class: "section-intro" }, [inline(sec.intro)]) : null,
      builder(sec),
    ]);
  }

  // Footer links from SITE.footer.
  function renderFooter() {
    var footer = document.querySelector(".site-footer");
    var data = SITE.footer;
    if (!footer || !data) return;
    footer.textContent = "";
    footer.append(
      el("p", { text: data.note }),
      el("ul", null, (data.links || []).map(function (l) {
        return el("li", null, [el("a", { href: safeUrl(l.href), text: l.label })]);
      })),
      el("p", { "aria-hidden": "true", text: data.readout })
    );
  }

  // A visible red panel instead of a blank page when something's wrong.
  function showError(main, title, message, hint) {
    main.append(el("div", { class: "content-error", role: "alert" }, [
      el("h2", { text: title }),
      el("pre", { text: message }),
      hint ? el("p", { text: hint }) : null,
    ]));
  }

  // The page's text is a .js file, so a typo is a syntax error and window.PAGE never
  // gets defined. js/error-trap.js recorded the browser's error (file and line).
  function missingDataDetails() {
    var trapped = window.scriptErrors || [];
    return {
      message: trapped.length ? trapped.join("\n") : "window.PAGE is not defined.",
      hint: (trapped.length ? "" : "Open the browser console (Cmd+Option+J in Chrome, Cmd+Option+K in Firefox) for details. ") +
        "Common causes: a missing comma, a missing closing bracket, or a straight quote (\") inside text."
    };
  }

  /* ---------------- Go! ---------------- */
  function render() {
    var main = document.getElementById("main");
    if (!main) return;

    var page = window.PAGE;
    if (!page || typeof page !== "object") {
      var d = missingDataDetails();
      showError(main, "Content error", d.message, d.hint);
      return;
    }

    try {
      var images = SITE.images || {};
      var name = pickImageName(page);
      var image = images[name];
      if (!image) {
        throw new Error('No image named "' + name + '" in js/site-data.js (check "image" in this page\'s data file, or SITE.rotation).');
      }

      main.append(viewscreen(page, image));
      Site.showBackdrop(name);
      Site.imageName = name;
      (page.sections || []).forEach(function (sec, i) { main.append(renderSection(sec, i)); });
      renderFooter();
      drawPsfMarks(Site.psfParams(image.psf));
    } catch (err) {
      showError(main, "Content error", err.message);
    }
  }

  render();
})();
