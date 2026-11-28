/* TEEM project page — nav highlighting, reveal, lightbox, copy-to-clipboard */
(function () {
  "use strict";

  /* ---------- 1. active nav link ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var id = "#" + e.target.id;
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-72px 0px -68% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 2. scroll reveal ---------- */
  var targets = Array.prototype.slice
    .call(document.querySelectorAll(".sec .wrap > *, .mstep, .score, .vgroup-head, .video-card, .figure, .table-wrap"))
    /* the collapsible abstract is display:none until opened, so it would never
       reach full opacity through the observer — let its own animation handle it */
    .filter(function (el) { return el.id !== "absFull"; });
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          obs.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    targets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(i % 6, 5) * 40 + "ms";
      revealer.observe(el);
    });
  }

  /* ---------- 3. figure / video lightbox ---------- */
  var box = document.getElementById("lightbox");
  var boxImg = box ? box.querySelector("img") : null;
  var boxVid = document.getElementById("lightboxVideo");

  function closeBox() {
    if (!box) return;
    box.hidden = true;
    document.body.style.overflow = "";
    if (boxVid) {
      boxVid.pause();
      boxVid.removeAttribute("src");
      boxVid.load();
      boxVid.hidden = true;
    }
  }

  document.addEventListener("click", function (e) {
    var frame = e.target.closest(".video-frame");
    if (frame && boxVid && !frame.classList.contains("is-missing")) {
      var src = frame.querySelector("video");
      src = src && (src.currentSrc || src.getAttribute("src"));
      if (src) {
        boxVid.src = src;
        boxVid.hidden = false;
        if (boxImg) boxImg.hidden = true;
        box.hidden = false;
        document.body.style.overflow = "hidden";
        var p = boxVid.play();
        if (p && p.catch) p.catch(function () {});
        return;
      }
    }
    var img = e.target.closest("[data-zoom]");
    if (img && box) {
      boxImg.hidden = false;
      if (boxVid) { boxVid.hidden = true; boxVid.pause(); }
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt || "";
      box.hidden = false;
      document.body.style.overflow = "hidden";
      return;
    }
    if (e.target === box || e.target === boxImg || e.target === boxVid) closeBox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && box && !box.hidden) closeBox();
  });

  /* ---------- 3b. lazy clips: load near the viewport, play only on screen ---------- */
  var clips = Array.prototype.slice.call(document.querySelectorAll(".video-frame video"));
  clips.forEach(function (v) {
    v.addEventListener("error", function () {
      var f = v.closest(".video-frame");
      if (f) f.classList.add("is-missing");
    });
  });
  if ("IntersectionObserver" in window && clips.length) {
    var player = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          var want = v.closest(".video-frame").classList.contains("is-missing") ? false : e.isIntersecting;
          if (e.isIntersecting && !v.getAttribute("src")) {
            var s = v.getAttribute("data-src");
            if (s) v.setAttribute("src", s);
          }
          if (want) {
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "240px 0px", threshold: 0.3 }
    );
    clips.forEach(function (v) { player.observe(v); });
  } else {
    clips.forEach(function (v) {
      var s = v.getAttribute("data-src");
      if (s) v.setAttribute("src", s);
    });
  }

  /* ---------- 4. copy bibtex ---------- */
  var copyBtn = document.querySelector("[data-copy]");
  if (copyBtn) {
    var src = document.querySelector(copyBtn.getAttribute("data-copy"));
    copyBtn.addEventListener("click", function () {
      var text = src ? src.innerText : "";
      var done = function () {
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("done");
        setTimeout(function () {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("done");
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* noop */ }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- 5. expandable abstract ---------- */
  var absBtn = document.getElementById("absToggle");
  var absFull = document.getElementById("absFull");
  if (absBtn && absFull) {
    var absLabel = absBtn.querySelector(".abs-toggle-text");
    absBtn.addEventListener("click", function () {
      var open = absBtn.getAttribute("aria-expanded") === "true";
      absFull.hidden = open;
      absBtn.setAttribute("aria-expanded", open ? "false" : "true");
      if (absLabel) absLabel.textContent = open ? "Read full abstract" : "Collapse abstract";
    });
  }

  /* ---------- 6. warn about unfilled links (author only) ---------- */
  document.querySelectorAll("[data-todo]").forEach(function (el) {
    el.setAttribute("title", "TODO: " + el.getAttribute("data-todo"));
    el.addEventListener("click", function (e) {
      if (el.getAttribute("href") === "#") e.preventDefault();
    });
  });
})();
