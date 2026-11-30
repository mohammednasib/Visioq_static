/* VisioQ immersive layer: smooth scroll, reveals, cursor, a loader on the home
   page and, in the hero of every page, a real-time 3D "Q" built from the logo
   shape.

   Loaded as a module after site.js. Everything here is an enhancement: if this
   file, WebGL or a library fails, the page works as plain HTML.

   Libraries (js/vendor/): three.module.min.js, gsap.min.js, ScrollTrigger.min.js,
   lenis.min.js. gsap and Lenis are classic scripts (globals); Three.js is
   imported only on pages that have a hero.

   To change the 3D model, edit buildQ() below, or replace it: any function
   that returns { group, parts, setOpen } works (see README). */

const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const small = window.matchMedia("(max-width: 820px)").matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const homeHero = document.querySelector(".vq-home-hero");
const hero = homeHero || document.querySelector(".vq-page-hero");   // every page with a hero gets the 3D Q
const loader = document.querySelector("[data-loader]");

// ── Loader (home page only; the markup is in the page) ──────────────────────
const loading = (() => {
  if (!loader) return { set() {}, done() {} };
  const num = loader.querySelector("[data-loader-count]");
  let shown = 0, target = 8, finished = false, raf = 0;
  const tick = () => {
    shown += (target - shown) * 0.12;
    if (target - shown < 0.5) shown = target;
    num.textContent = Math.round(shown) + "%";
    if (finished && shown >= 100) {
      loader.classList.add("is-done");
      root.classList.add("vq-ready");
      setTimeout(() => loader.remove(), 900);
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return {
    set(v) { target = Math.max(target, v); },
    done() { target = 100; finished = true; },
  };
})();
if (!loader) root.classList.add("vq-ready");

// ── Smooth scroll ───────────────────────────────────────────────────────────
let lenis = null;
if (!reduce && window.Lenis && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const to = document.querySelector(a.getAttribute("href"));
    if (to) { ev.preventDefault(); lenis.scrollTo(to, { offset: -110 }); }
  });
} else if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

// ── Split text helpers ──────────────────────────────────────────────────────
// Words stay whole (so lines wrap normally); screen readers get the plain text.
function split(el, letters) {
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const out = [];
  text.split(/\s+/).forEach((word, i, all) => {
    const mask = document.createElement("span");
    mask.className = "vq-word";
    mask.setAttribute("aria-hidden", "true");
    if (letters) {
      Array.from(word).forEach((ch) => {
        const s = document.createElement("span");
        s.className = "vq-char";
        s.textContent = ch;
        mask.append(s);
        out.push(s);
      });
    } else {
      const s = document.createElement("span");
      s.className = "vq-word__in";
      s.textContent = word;
      mask.append(s);
      out.push(s);
    }
    el.append(mask);
    if (i < all.length - 1) el.append(" ");
  });
  return out;
}

// ── Reveals, counters ───────────────────────────────────────────────────────
if (!reduce && gsap && ScrollTrigger) {
  $$("main .vq-heading__title, main .vq-page-hero__title").forEach((title) => {
    const words = split(title, false);
    gsap.from(words, {
      yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.035,
      scrollTrigger: { trigger: title, start: "top 88%", once: true },
    });
  });
  const blocks = "main .vq-eyebrow, main .vq-heading__desc, main .vq-solution, main .vq-card, main .vq-stat, main .vq-reason, main .vq-credential, main .vq-principle, main .vq-contact-item, main .vq-inquiry";
  ScrollTrigger.batch($$(blocks).filter((el) => !el.closest(".vq-home-hero")), {
    start: "top 90%", once: true,
    onEnter: (els) => gsap.from(els, { y: 44, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity,visibility" }),
  });
  // Section media drifts slightly slower than the page.
  $$("main .vq-solution__media img, main .vq-company__media img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } });
  });
  // Count up the figures that are plain numbers ("1000+", "10+"); others stay as written.
  $$(".vq-stat__value, .vq-reason__value").forEach((el) => {
    const m = el.textContent.trim().match(/^(\d[\d,]*)(\D*)$/);
    if (!m) return;
    const end = parseInt(m[1].replace(/,/g, ""), 10), suffix = m[2], o = { v: 0 };
    el.setAttribute("aria-label", el.textContent.trim());
    gsap.to(o, {
      v: end, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
      onUpdate: () => { el.textContent = Math.round(o.v) + suffix; },
    });
  });
}

// ── Cursor and magnetic buttons (mouse only) ────────────────────────────────
if (fine && !reduce && gsap) {
  const cursor = document.createElement("div");
  cursor.className = "vq-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = "<span>View</span>";
  document.body.append(cursor);
  const x = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const y = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  window.addEventListener("mousemove", (ev) => { x(ev.clientX); y(ev.clientY); cursor.classList.add("is-on"); }, { passive: true });
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-on"));
  const view = "a.vq-solution, a.vq-card, .vq-media-card a, a.vq-project, a.vq-news";
  document.addEventListener("mouseover", (ev) => {
    cursor.classList.toggle("is-view", Boolean(ev.target.closest(view)));
    cursor.classList.toggle("is-link", !ev.target.closest(view) && Boolean(ev.target.closest("a, button")));
  });
  $$(".vq-btn, .vq-round-btn").forEach((btn) => {
    const mx = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
    const my = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
    btn.addEventListener("mousemove", (ev) => {
      const r = btn.getBoundingClientRect();
      mx((ev.clientX - r.left - r.width / 2) * 0.28);
      my((ev.clientY - r.top - r.height / 2) * 0.28);
    });
    btn.addEventListener("mouseleave", () => { mx(0); my(0); });
  });
}

// ── Page transitions: fade out before following a link within the site ──────
if (!reduce) {
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("a[href]");
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || a.target || a.hasAttribute("download")) return;
    const href = a.getAttribute("href");
    if (/^(#|mailto:|tel:|https?:)/.test(href)) return;
    ev.preventDefault();
    root.classList.add("vq-leaving");
    setTimeout(() => { window.location.href = a.href; }, 260);
  });
  window.addEventListener("pageshow", () => root.classList.remove("vq-leaving"));
}

// ── Hero: 3D stage on every page; letters and scroll hint on the home page ──
const BRAND = "#cbf200";   // VisioQ lime. The Q keeps the brand colour on every slide.
// The Q's gradient, from its top-left edge to the tip of the tail: yellow-lime, brand lime, deep lime.
const Q_GRADIENT = ["#e6ff2e", "#cbf200", "#6c9300"];

if (homeHero) {
  const title = hero.querySelector("[data-slide-title]");
  // site.js swaps the headline text on every slide change; re-split it each time.
  // Splitting changes the headline's children too, and the observer reports
  // changes after the function returns, so those records are discarded with
  // takeRecords(). Without that the observer re-triggers itself forever.
  const watcher = new MutationObserver(() => animateTitle());
  const animateTitle = () => {
    if (reduce || !gsap) return;
    const chars = split(title, true);
    watcher.takeRecords();
    gsap.from(chars, { yPercent: 115, rotate: 6, duration: 0.8, ease: "power4.out", stagger: 0.022 });
  };
  watcher.observe(title, { childList: true });

  const hint = document.createElement("a");
  hint.className = "vq-scroll-hint";
  hint.href = "#after-hero";
  hint.innerHTML = '<span class="vq-scroll-hint__line" aria-hidden="true"></span>Scroll to explore';
  hero.append(hint);
  const next = hero.nextElementSibling;
  if (next && !next.id) next.id = "after-hero";

  startStage().then((ok) => {
    loading.set(100); loading.done();
    if (ok) setTimeout(animateTitle, loader ? 500 : 0); else animateTitle();
  });
  setTimeout(() => loading.done(), 7000); // never trap the visitor behind the loader
} else {
  loading.done();
  if (hero) startStage();   // inner pages: the Q sits in the page hero
}

async function startStage() {
  const probe = document.createElement("canvas");
  if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return false;
  let THREE;
  try {
    loading.set(35);
    THREE = await import("./vendor/three.module.min.js");
    loading.set(70);
  } catch (e) { return false; }

  const canvas = document.createElement("canvas");
  canvas.className = "vq-stage";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: "high-performance" });
  } catch (e) { canvas.remove(); return false; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 7);

  // Studio lighting, baked into an environment map: two soft boxes and a lime rim.
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x1c241a, side: THREE.BackSide })));
  const panel = (color, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(new THREE.Color(6, 6, 6), 6, 3, 0, 7, 3);
  panel(new THREE.Color(2.2, 2.4, 2.6), 3, 6, -7, 1, 2);
  panel(new THREE.Color(3.2, 3.9, 0), 2, 7, 7, 0, -4);
  panel(new THREE.Color(0.5, 0.6, 0.1), 8, 2, 0, -7, 0);
  panel(new THREE.Color(1.1, 1.15, 1.2), 7, 4, -2, 2, 8);   // front fill, so the dark glass is never pure black
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  pmrem.dispose();

  const accent = new THREE.Color(BRAND);

  const q = buildQ(THREE);
  const rig = new THREE.Group();   // follows the mouse
  rig.add(q.group);
  scene.add(rig);

  const rim = new THREE.PointLight(accent, 30, 12);
  rim.position.set(2.5, 1.2, -2.2);
  scene.add(rim);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-3, 4, 5);
  scene.add(key);

  // Particles released by the Q, and large soft "bokeh" lights far behind it.
  const dot = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.35, "rgba(255,255,255,.55)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const cloud = (count, rMin, rMax, size, opacity) => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = rMin + Math.random() * (rMax - rMin), a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = r * Math.sin(b) * Math.sin(a) * 0.7; pos[i * 3 + 2] = r * Math.cos(b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: dot, color: accent, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
    return new THREE.Points(geo, mat);
  };
  const sparks = cloud(small ? 260 : 900, 1.3, 3.6, 0.045, 0.9);
  q.group.add(sparks);
  const bokeh = cloud(small ? 16 : 46, 5, 9, 1.1, 0.16);
  bokeh.position.z = -6;
  scene.add(bokeh);

  // State driven by the mouse and by scroll.
  const mouse = { x: 0, y: 0 };
  if (fine) window.addEventListener("mousemove", (ev) => { mouse.x = ev.clientX / window.innerWidth * 2 - 1; mouse.y = ev.clientY / window.innerHeight * 2 - 1; }, { passive: true });
  let progress = 0, heroPart = 0, heroMid = 0, heroTall = 0;
  const measure = () => {
    const box = hero.getBoundingClientRect();
    heroMid = box.top + box.height / 2; heroTall = box.height;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progress = Math.min(1, window.scrollY / max);
    heroPart = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight));
  };
  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    measure();
  };
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", measure, { passive: true });
  resize();

  const ease = (t) => t * t * (3 - 2 * t);
  const clock = new THREE.Clock();
  let burst = 0, started = false;
  const frame = () => {
    const t = clock.getElapsedTime();
    const wide = camera.aspect > 1.05;
    const reach = Math.tan(THREE.MathUtils.degToRad(17.5)) * 7 * camera.aspect; // half the visible width

    // Position: right of the headline in the hero, then swinging side to side down the page.
    const side = wide ? reach * (small ? 0.42 : 0.58) : 0;
    const swing = Math.cos(progress * Math.PI * 3);
    const tx = wide ? THREE.MathUtils.lerp(side, side * swing, ease(heroPart)) : 0;
    const ty = wide ? 0.05 : -0.9 + heroPart * 0.9;
    const ts = (wide ? 1.08 : 0.78) * (1 - 0.22 * ease(heroPart));
    const k = started ? 0.06 : 1;   // the first frame starts in place instead of easing in from the centre
    started = true;
    if (homeHero) {
      q.group.position.x += (tx - q.group.position.x) * k;
      q.group.position.y += (ty - q.group.position.y) * k;
      q.group.scale.setScalar(q.group.scale.x + (ts - q.group.scale.x) * k);
    } else {
      // Inner pages: the Q belongs to the page hero. It stays beside the headline,
      // sized to the hero, and scrolls away with it.
      if (heroPart >= 1) { canvas.style.opacity = "0"; return; }   // hero is off screen, nothing to draw
      const tall = Math.tan(THREE.MathUtils.degToRad(17.5)) * 7 * 2;   // visible height at the Q's depth
      q.group.position.x = wide ? reach * (small ? 0.42 : 0.6) : 0;
      q.group.position.y = (0.5 - (heroMid + 36) / window.innerHeight) * tall;   // 36px lower: the header covers the hero's top
      q.group.scale.setScalar(Math.min(1, 0.5 * heroTall / window.innerHeight * tall / 2.3) * (wide ? 1 : 0.8));
    }

    // The Q opens into its modules as the page scrolls and re-assembles twice on the way down.
    // On inner pages it stays whole: it leaves with the hero before it could open.
    const open = homeHero ? (1 - Math.cos(progress * Math.PI * 4)) / 2 : 0;
    burst += (open - burst) * 0.07;
    q.setOpen(burst > 0.004);   // below this the pieces sit together, so the smooth ring is shown
    q.parts.forEach((p) => {
      p.mesh.position.set(p.dir.x * burst * p.far, p.dir.y * burst * p.far, p.z * burst);
      p.mesh.rotation.set(p.spin.x * burst, p.spin.y * burst, p.spin.z * burst);
    });
    sparks.scale.setScalar(1 + burst * 0.55);
    sparks.rotation.z = t * 0.03;
    sparks.rotation.y = t * 0.05;

    q.group.rotation.y = -0.3 + (homeHero ? progress * Math.PI * 3 : heroPart * 0.9) + Math.sin(t * 0.35) * 0.12;
    q.group.rotation.x = 0.18 + Math.sin(t * 0.27) * 0.06;
    q.group.rotation.z = Math.sin(t * 0.2) * 0.04;
    rig.rotation.y += (mouse.x * 0.32 - rig.rotation.y) * 0.05;
    rig.rotation.x += (mouse.y * 0.2 - rig.rotation.x) * 0.05;
    bokeh.position.x += (-mouse.x * 0.5 - bokeh.position.x) * 0.03;
    bokeh.rotation.z = t * 0.01;

    // Dim the stage behind the reading sections so text stays clear.
    // On phones it sits behind the hero text, fainter on inner pages where there is a paragraph to read.
    canvas.style.opacity = String((small ? (homeHero ? 0.55 : 0.35) : 1) * (1 - 0.62 * ease(heroPart)));
    renderer.render(scene, camera);
  };

  document.body.classList.add("vq-immersive");
  if (reduce) { frame(); return true; }   // one still frame, no motion
  let running = true;
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) loop(); });
  const loop = () => { if (!running) return; frame(); requestAnimationFrame(loop); };
  loop();
  return true;
}

/* The centrepiece: the VisioQ "Q" in 3D, in the logo's proportions: a ring with
   an opening at the lower right and the tail just outside that opening. One
   gradient (Q_GRADIENT) runs across the whole Q. At rest the ring is a single
   smooth piece; when the Q opens on scroll it is swapped for the same ring cut
   into eleven pieces, and each piece (and the tail) knows which way to fly.
   Returns { group, parts, setOpen }. */
function buildQ(THREE) {
  const group = new THREE.Group();
  const R = 1.35;   // half the width the gradient is spread over (the tail reaches 1.3)

  // The gradient as a texture: top-left of the Q to the bottom-right.
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const g = cv.getContext("2d"), grad = g.createLinearGradient(0, 0, 256, 256);
  Q_GRADIENT.forEach((hex, i, all) => grad.addColorStop(i / (all.length - 1), hex));
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const ramp = new THREE.CanvasTexture(cv);
  ramp.colorSpace = THREE.SRGBColorSpace;
  // Every face of a block looks the gradient up by where it sits in the Q.
  const at = (v, i) => new THREE.Vector2((v[i * 3] + R) / (2 * R), (v[i * 3 + 1] + R) / (2 * R));
  const UVGenerator = {
    generateTopUV: (geo, v, a, b, c) => [at(v, a), at(v, b), at(v, c)],
    generateSideWallUV: (geo, v, a, b, c, d) => [at(v, a), at(v, b), at(v, c), at(v, d)],
  };
  // Mostly self-lit, so the lime stays true to the brand colour; the clearcoat adds the gloss.
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map: ramp, metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12,
    emissive: 0xffffff, emissiveMap: ramp, emissiveIntensity: 0.34, envMapIntensity: 0.3,
  });

  const parts = [];
  const deg = Math.PI / 180;
  // One piece of the Q: the part of a ring between two angles and two radii.
  const arc = (a0, a1, r0, r1, segments) => {
    const s = new THREE.Shape();
    s.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
    s.absarc(0, 0, r1, a0, a1, false);
    s.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0);
    s.absarc(0, 0, r0, a1, a0, true);
    s.closePath();
    // bevelOffset pulls the rounded edge inward, so the outline keeps the logo's exact size.
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.012, bevelOffset: -0.012, bevelSegments: 4, curveSegments: segments, UVGenerator });
    geo.translate(0, 0, -0.15);
    const mesh = new THREE.Mesh(geo, material);
    group.add(mesh);
    return mesh;
  };
  const flying = (mesh, a0, a1) => {
    const mid = (a0 + a1) / 2;
    parts.push({
      mesh, dir: new THREE.Vector2(Math.cos(mid), Math.sin(mid)),
      far: 0.7 + Math.random() * 0.9, z: (Math.random() - 0.5) * 2.2,
      spin: new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.6),
    });
  };

  // Proportions measured from the logo (img/brand/q-symbol.png), with the ring's outer radius as 1.
  const RING_IN = 0.66, RING_OUT = 1;            // the ring
  const TAIL_IN = 1.012, TAIL_OUT = 1.325;       // the tail sits just outside the ring
  const CUT_FROM = -47 * deg, CUT_TO = -16 * deg; // the opening at the lower right, which the tail spans
  const ringFrom = CUT_TO, ringSpan = Math.PI * 2 - (CUT_TO - CUT_FROM);

  // At rest the ring is one smooth piece, as in the logo.
  const solid = arc(ringFrom, ringFrom + ringSpan, RING_IN, RING_OUT, 96);
  // When the Q opens, the same ring cut into pieces takes its place.
  const n = 11, pieces = [];
  for (let i = 0; i < n; i++) {
    const a0 = ringFrom + (ringSpan / n) * i, a1 = ringFrom + (ringSpan / n) * (i + 1);
    const mesh = arc(a0, a1, RING_IN, RING_OUT, 12);
    mesh.visible = false;
    pieces.push(mesh);
    flying(mesh, a0, a1);
  }
  flying(arc(CUT_FROM, CUT_TO, TAIL_IN, TAIL_OUT, 16), CUT_FROM, CUT_TO);
  const setOpen = (open) => { solid.visible = !open; pieces.forEach((m) => { m.visible = open; }); };
  return { group, parts, setOpen };
}
