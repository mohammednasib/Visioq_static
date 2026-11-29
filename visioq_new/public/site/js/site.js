/* VisioQ static site — behaviour for the theme button, header, hero slider,
   list filters and enquiry forms. Plain JavaScript, no dependencies. */
(function () {
  "use strict";

  var CONTACT_EMAIL = "info@visioq.qa";
  var SLIDE_INTERVAL = 7000;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function each(root, selector, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), fn);
  }

  // ── White / black theme ───────────────────────────────────────────────────
  // The <head> of every page applies the saved theme before the page is drawn;
  // this part handles the button and remembers the choice for the next visit.
  var root = document.documentElement;
  var labelTheme = function () {
    var dark = root.getAttribute("data-theme") === "dark";
    each(document, "[data-theme-toggle]", function (button) {
      button.setAttribute("aria-label", dark ? "Switch to white theme" : "Switch to black theme");
      button.setAttribute("title", dark ? "White theme" : "Black theme");
    });
  };
  each(document, "[data-theme-toggle]", function (button) {
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("vq-theme", next); } catch (e) { /* private mode: lasts for this page only */ }
      labelTheme();
    });
  });
  labelTheme();

  // ── Header: scroll state, dropdown menus, mobile drawer ───────────────────
  var header = document.querySelector("[data-header]");
  if (header) {
    var toggle = header.querySelector("[data-drawer-toggle]");

    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var setMenu = function (item, open) {
      item.classList.toggle("is-open", open);
      item.querySelector("button").setAttribute("aria-expanded", String(open));
    };
    var closeMenus = function (except) {
      each(header, "[data-menu]", function (item) { if (item !== except) setMenu(item, false); });
    };
    var setDrawer = function (open) {
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    each(header, "[data-menu]", function (item) {
      item.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse") { closeMenus(item); setMenu(item, true); }
      });
      item.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") setMenu(item, false);
      });
      item.querySelector("button").addEventListener("click", function () {
        var open = !item.classList.contains("is-open");
        closeMenus(item);
        setMenu(item, open);
      });
    });

    toggle.addEventListener("click", function () { setDrawer(!header.classList.contains("is-open")); });

    each(header, "[data-drawer-section]", function (section) {
      var button = section.querySelector("button");
      var group = section.querySelector(".vq-drawer__group");
      button.addEventListener("click", function () {
        var open = group.hidden;
        each(header, "[data-drawer-section]", function (other) {
          other.querySelector(".vq-drawer__group").hidden = true;
          other.querySelector("button").classList.remove("is-open");
          other.querySelector("button").setAttribute("aria-expanded", "false");
        });
        group.hidden = !open;
        button.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", String(open));
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeMenus(); setDrawer(false); }
    });
    document.addEventListener("pointerdown", function (e) {
      if (!header.contains(e.target)) { closeMenus(); setDrawer(false); }
    });
  }

  // ── Home hero slider ──────────────────────────────────────────────────────
  var carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    var slides = carousel.querySelectorAll(".vq-home-hero__slide");
    var dots = carousel.querySelectorAll("[data-slide-dot]");
    var animated = carousel.querySelectorAll(".vq-home-hero__animate");
    var parts = {
      badge: carousel.querySelector("[data-slide-badge]"),
      label: carousel.querySelector("[data-slide-label]"),
      title: carousel.querySelector("[data-slide-title]"),
      description: carousel.querySelector("[data-slide-description]"),
      link: carousel.querySelector("[data-slide-link]"),
    };
    var count = slides.length;
    var index = 0;
    var paused = false;
    var timer = null;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };

    var schedule = function () {
      clearTimeout(timer);
      if (paused || reduceMotion) return;
      timer = setTimeout(function () { go(index + 1); }, SLIDE_INTERVAL);
    };

    // Slides may hold a background video: only the one on show plays. Visitors
    // who ask for reduced motion keep the still image (the video's poster).
    var playVideos = function () {
      Array.prototype.forEach.call(slides, function (slide, i) {
        var video = slide.querySelector("[data-slide-video]");
        if (!video) return;
        if (i === index && !reduceMotion) {
          var started = video.play();
          if (started && started.catch) started.catch(function () { /* autoplay blocked: poster stays */ });
        } else {
          video.pause();
          // Start loading the next slide's video now, so it is ready for its turn.
          if (i === (index + 1) % count && !reduceMotion && video.preload === "none") video.preload = "auto";
        }
      });
    };

    var go = function (next) {
      index = (next + count) % count;
      var data = slides[index].dataset;

      Array.prototype.forEach.call(slides, function (slide, i) {
        slide.classList.toggle("is-active", i === index);
        slide.setAttribute("aria-hidden", String(i !== index));
      });
      playVideos();
      Array.prototype.forEach.call(dots, function (dot, i) {
        dot.classList.toggle("is-active", i === index);
        dot.setAttribute("aria-current", String(i === index));
      });

      parts.badge.textContent = "Slide " + pad(index + 1) + " / " + pad(count) + " - " + data.discipline;
      parts.label.textContent = data.label;
      parts.title.textContent = data.title;
      parts.description.textContent = data.description;
      parts.link.setAttribute("href", data.href);

      // Replay the rise-in animation for the new text.
      Array.prototype.forEach.call(animated, function (el) {
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "";
      });

      schedule();
    };

    carousel.querySelector("[data-slide-prev]").addEventListener("click", function () { go(index - 1); });
    carousel.querySelector("[data-slide-next]").addEventListener("click", function () { go(index + 1); });
    Array.prototype.forEach.call(dots, function (dot, i) {
      dot.addEventListener("click", function () { go(i); });
    });

    var pause = function (state) { return function () { paused = state; schedule(); }; };
    carousel.addEventListener("mouseenter", pause(true));
    carousel.addEventListener("mouseleave", pause(false));
    carousel.addEventListener("focusin", pause(true));
    carousel.addEventListener("focusout", pause(false));

    playVideos();
    schedule();
  }

  // ── List filters (News, Projects) ─────────────────────────────────────────
  each(document, "[data-filterable]", function (scope) {
    var buttons = scope.querySelectorAll("[data-filter]");
    var items = scope.querySelectorAll("[data-filter-list] > [data-type]");
    var textAll = scope.querySelector("[data-filter-all]");
    var textSome = scope.querySelector("[data-filter-some]");
    var reset = scope.querySelector("[data-filter-reset]");

    var apply = function (key) {
      Array.prototype.forEach.call(buttons, function (button) {
        var on = button.dataset.filter === key;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-pressed", String(on));
      });
      Array.prototype.forEach.call(items, function (item) {
        item.hidden = key !== "all" && item.dataset.type !== key;
      });
      if (textAll) textAll.hidden = key !== "all";
      if (textSome) textSome.hidden = key === "all";
    };

    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () { apply(button.dataset.filter); });
    });
    if (reset) reset.addEventListener("click", function () { apply("all"); });
  });

  // ── Enquiry forms ─────────────────────────────────────────────────────────
  // A static site has no server to receive a form, so submitting opens the
  // visitor's email app with the enquiry already written out, addressed to VisioQ.
  each(document, "[data-mail-form]", function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var lines = form.dataset.intro ? [form.dataset.intro, ""] : [];
      var values = {};
      each(form, "input[name], select[name], textarea[name]", function (field) {
        var value = field.value.trim();
        values[field.name] = value;
        if (value) lines.push(field.name + ": " + value);
      });

      var subject = form.dataset.subject || "Website enquiry";
      var subjectExtra = values[form.dataset.subjectField];
      if (subjectExtra) subject += " — " + subjectExtra;

      window.location.href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));

      var status = form.querySelector("[data-mail-status]") ||
        (form.parentElement && form.parentElement.querySelector("[data-mail-status]"));
      if (status) {
        status.textContent = "Your email app should now open with this message ready to send. " +
          "If it doesn't, write to " + CONTACT_EMAIL + ".";
        status.hidden = false;
      }
    });
  });

  // ── Footer year ───────────────────────────────────────────────────────────
  each(document, "[data-year]", function (el) { el.textContent = new Date().getFullYear(); });
})();
