// One function per page. Each returns { seo: { title, description }, html }
// (the portal preview returns a complete document because it has its own shell).

import { CONTACT, ADDRESS_ONE_LINE, SERVICE_OPTIONS } from "./data/site.mjs";
import { NEWS, NEWS_FILTERS, PROJECTS, PROJECT_FILTERS, PROJECT_STATS } from "./data/media.mjs";
import { SERVICE_SHARED as S } from "./data/services.mjs";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { address, esc, head, themeToggle } from "./layout.mjs";

// Hero videos live in visioq_new/public/site/video/. A slide plays its video
// only when that file is there; otherwise it shows its image as before.
const VIDEO_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "visioq_new", "public", "site", "video");
const hasVideo = (file) => Boolean(file) && existsSync(join(VIDEO_DIR, file));
// A video may have a still next to it with the same name (hero-av.mp4 ->
// hero-av.jpg): its opening frame. The slide then shows that still while the
// video loads, so the picture does not jump when playback starts.
const videoStill = (ctx, s) => {
  const still = hasVideo(s.video) ? s.video.replace(/\.mp4$/, ".jpg") : "";
  return still && existsSync(join(VIDEO_DIR, still)) ? ctx.asset(`video/${still}`) : ctx.img(s.image);
};

const CONTENT_ID = "page-content";

// ── Shared blocks ────────────────────────────────────────────────────────────

// An action is { label, to } (another page) or { label, scrollTo } (an element id on this page).
function heroAction(ctx, action, className) {
  const href = action.to ? ctx.link(action.to) : `#${action.scrollTo}`;
  return `<a href="${href}" class="${className}">${esc(action.label)}</a>`;
}

function pageHero(ctx, {
  image, imageAlt = "", eyebrow, title, description,
  primary = { label: "Request a consultation ↗", to: "/contact" },
  secondary = { label: "Explore capabilities", scrollTo: CONTENT_ID },
}) {
  return `
      <section class="vq-page-hero">
        <img src="${ctx.img(image)}" alt="${esc(imageAlt)}" class="vq-page-hero__image">
        <div class="vq-page-hero__scrim"></div>
        <img src="${ctx.img("decor/vision-field.svg")}" alt="" class="vq-decor vq-page-hero__vision" aria-hidden="true">
        <div class="vq-page-hero__content">
          <p class="vq-kicker">${esc(eyebrow)}</p>
          <h1 class="vq-page-hero__title">${esc(title)}</h1>
          <p class="vq-page-hero__desc">${esc(description)}</p>
          <div class="vq-actions">
            ${heroAction(ctx, primary, "vq-btn vq-btn--primary")}
            ${heroAction(ctx, secondary, "vq-btn vq-btn--ghost")}
          </div>
        </div>
      </section>`;
}

function quoteCta(ctx, {
  eyebrow = "Start a conversation",
  title,
  description = "Share your site, priorities, and timeline. We respond within one business day.",
  button = "Request a quote ↗",
}) {
  return `
      <section class="vq-cta">
        <div class="vq-wrap">
          <div class="vq-cta__copy">
            <p class="vq-kicker">${esc(eyebrow)}</p>
            <h2 class="vq-cta__title">${esc(title)}</h2>
            <p class="vq-cta__desc">${esc(description)}</p>
          </div>
          <a href="${ctx.link("/contact")}" class="vq-btn vq-btn--primary">${esc(button)}</a>
        </div>
      </section>`;
}

const serviceOptions = (placeholder) => `<option value="" disabled selected>${placeholder}</option>
                  ${SERVICE_OPTIONS.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("\n                  ")}`;

function filters(items, label, extraClass = "") {
  return `<div class="vq-filters${extraClass}" role="group" aria-label="${label}" data-filters>
              ${items.map((f, i) =>
                `<button type="button" class="vq-filter${i === 0 ? " is-active" : ""}" aria-pressed="${i === 0}" data-filter="${f.key}">${esc(f.label)}</button>`).join("\n              ")}
            </div>`;
}

// ── Home ─────────────────────────────────────────────────────────────────────

const SLIDES = [
  {
    discipline: "Security Solutions",
    label: "CCTV Surveillance",
    title: "Protecting What Matters Most",
    description: "Advanced surveillance systems designed to protect your people, property, and operations across Qatar.",
    image: "home/hero.jpg",
    video: "hero-security.mp4",
    to: "/services/security",
  },
  {
    discipline: "Audio Visual Solutions",
    label: "Meeting Rooms & Video Walls",
    title: "Rooms That Help Teams Connect",
    description: "Purpose-built AV environments that help teams communicate clearly—from one meeting room to an entire venue.",
    image: "services/av.jpg",
    video: "hero-av.mp4",
    to: "/services/av",
  },
  {
    discipline: "ELV Solutions",
    label: "Structured Cabling & Networks",
    title: "Infrastructure Built to Perform",
    description: "Coordinated low-voltage infrastructure for connectivity, communications, operations, and future growth.",
    image: "services/elv.jpg",
    video: "hero-elv.mp4",
    to: "/services/elv",
  },
  {
    discipline: "Physical Security",
    label: "Barriers, Bollards & Turnstiles",
    title: "Control Every Point of Entry",
    description: "Robust vehicle and pedestrian security balancing protection, throughput, and architectural intent.",
    image: "services/physical.jpg",
    video: "hero-physical.mp4",
    to: "/services/physical",
  },
];

const STATS = [
  { value: "1000+", label: "Projects Delivered" },
  { value: "10+", label: "Years Experience" },
  { value: "24/7", label: "Technical Support" },
  { value: "Qatar", label: "Nationwide Coverage" },
];

const HOME_PRINCIPLES = [
  { icon: "vision", title: "Our Vision", text: "To be Qatar's trusted partner for integrated technology and security solutions." },
  { icon: "mission", title: "Our Mission", text: "Deliver dependable, future-ready systems through expert design, installation, and support." },
  { icon: "quality", title: "Quality Policy", text: "Maintain measurable quality, safety, and customer satisfaction across every project." },
];

const SOLUTIONS = [
  { key: "security", title: "Security Solutions", text: "Intelligent systems that protect sites, assets, and people.", list: "CCTV • Access Control • Intrusion Detection" },
  { key: "av", title: "Audio Visual Solutions", text: "Connected spaces for clearer communication and collaboration.", list: "Meeting Rooms • Video Walls • Digital Signage" },
  { key: "elv", title: "ELV Solutions", text: "Reliable low-voltage infrastructure engineered for performance.", list: "Structured Cabling • SMATV • Intercom" },
  { key: "physical", title: "Physical Security", text: "Layered perimeter and entry protection for critical facilities.", list: "Barriers • Bollards • Turnstiles" },
];

const HOME_CREDENTIALS = [
  { seal: "MOI", title: "MOI SSD Approved", sub: "Security Systems Department" },
  { seal: "ICV", title: "ICV Certified", sub: "In-Country Value" },
  { seal: "ICA", title: "ICA Certified", sub: "Industry accreditation" },
  { seal: "BQC", title: "BQC Certified", sub: "Business quality compliance" },
  { seal: "ISO", title: "ISO 9001:2015", sub: "Quality management system" },
];

const REASONS = [
  { value: "1000+", title: "Projects", text: "Delivered across sectors and site scales." },
  { value: "10+", title: "Years Experience", text: "Local knowledge with proven continuity." },
  { value: "24/7", title: "Support", text: "Responsive help when operations cannot wait." },
  { value: "100%", title: "Expert Engineers", text: "Qualified specialists from design to handover." },
];

const HOME_MEDIA = [
  { type: "project", badge: "Project", title: "Enterprise CCTV Upgrade", meta: "Commercial • Doha", image: "home/media-project.jpg", to: "/media/projects" },
  { type: "case", badge: "Case Study", title: "Connected Meeting Spaces", meta: "Corporate • West Bay", image: "home/media-case-study.jpg", to: "/media/projects" },
  { type: "insight", badge: "Insight", title: "A Practical Guide to ELV Planning", meta: "5 min read • Technical", image: "home/media-insight.jpg", to: "/media/news" },
];

const pad2 = (n) => String(n).padStart(2, "0");

// Shown while the 3D hero loads; js/immersive.js counts it up and removes it.
// Without JavaScript it is never shown.
function homeLoader(ctx) {
  return `
      <div class="vq-loader" data-loader aria-hidden="true">
        <img src="${ctx.img("brand/logo.png")}" alt="" class="vq-loader__logo">
        <span class="vq-loader__count" data-loader-count>0%</span>
        <span class="vq-loader__label">Loading experience</span>
      </div>
      <noscript><style>.vq-loader { display: none; }</style></noscript>`;
}

function homeHero(ctx) {
  const first = SLIDES[0];
  return `
      <section class="vq-home-hero" aria-roledescription="carousel" aria-label="Featured solutions" data-carousel>
        ${SLIDES.map((s, i) => `<div class="vq-home-hero__slide${i === 0 ? " is-active" : ""}" aria-hidden="${i !== 0}"
          data-discipline="${esc(s.discipline)}" data-label="${esc(s.label)}" data-title="${esc(s.title)}"
          data-description="${esc(s.description)}" data-href="${ctx.link(s.to)}">
          <img src="${videoStill(ctx, s)}" alt=""${i === 0 ? "" : ' loading="lazy"'}>${hasVideo(s.video) ? `
          <video muted loop playsinline preload="${i === 0 ? "auto" : "none"}" poster="${videoStill(ctx, s)}" aria-hidden="true" data-slide-video>
            <source src="${ctx.asset(`video/${s.video}`)}" type="video/mp4">
          </video>` : ""}
        </div>`).join("\n        ")}
        <div class="vq-home-hero__scrim"></div>
        <div class="vq-home-hero__fade"></div>

        <div class="vq-home-hero__content vq-wrap">
          <p class="vq-badge vq-home-hero__animate" data-slide-badge>Slide 01 / ${pad2(SLIDES.length)} - ${esc(first.discipline)}</p>
          <div class="vq-home-hero__text vq-home-hero__animate">
            <p class="vq-home-hero__label" data-slide-label>${esc(first.label)}</p>
            <h1 class="vq-home-hero__title" data-slide-title>${esc(first.title)}</h1>
            <p class="vq-home-hero__desc" data-slide-description>${esc(first.description)}</p>
          </div>
          <div class="vq-home-hero__actions vq-home-hero__animate">
            <a href="${ctx.link(first.to)}" class="vq-btn vq-btn--primary vq-btn--hero" data-slide-link>
              Learn More
              <img src="${ctx.img("icons/arrow-up-right-dark.svg")}" alt="" width="16" height="16" class="vq-btn__icon">
            </a>
            <a href="${ctx.link("/contact")}" class="vq-btn vq-btn--ghost vq-btn--hero">Contact Us</a>
          </div>
        </div>

        <div class="vq-carousel">
          <div class="vq-carousel__arrows">
            <button type="button" class="vq-round-btn vq-round-btn--ghost" aria-label="Previous slide" data-slide-prev>
              <img src="${ctx.img("icons/arrow-left.svg")}" alt="" width="18" height="18">
            </button>
            <button type="button" class="vq-round-btn vq-round-btn--lime" aria-label="Next slide" data-slide-next>
              <img src="${ctx.img("icons/arrow-right-dark.svg")}" alt="" width="18" height="18">
            </button>
          </div>
          <div class="vq-dots">
            ${SLIDES.map((s, i) =>
              `<button type="button" class="vq-dot${i === 0 ? " is-active" : ""}" aria-current="${i === 0}" aria-label="Show ${esc(s.discipline)}" data-slide-dot></button>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeTrust() {
  return `
      <section class="vq-trust" aria-label="Trusted in Qatar">
        <div class="vq-wrap">
          <div class="vq-trust__statement">
            <p class="vq-trust__label">Trusted in Qatar</p>
            <p class="vq-trust__text">Built on compliance, reliability, and local expertise.</p>
          </div>
          <div class="vq-trust__divider"></div>
          <div class="vq-trust__stats">
            ${STATS.map((s) => `<div class="vq-stat">
              <p class="vq-stat__value">${s.value}</p>
              <p class="vq-stat__label">${s.label}</p>
            </div>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeCompany(ctx) {
  return `
      <section class="vq-section">
        <img src="${ctx.img("decor/company-ellipse-lg.svg")}" alt="" class="vq-decor vq-decor--company-lg" aria-hidden="true">
        <img src="${ctx.img("decor/company-ellipse-sm.svg")}" alt="" class="vq-decor vq-decor--company-sm" aria-hidden="true">
        <div class="vq-wrap vq-company">
          <div class="vq-company__story">
            <div class="vq-company__copy">
              <div class="vq-heading">
                <p class="vq-eyebrow">About VisioQ</p>
                <h2 class="vq-heading__title">Integrated solutions, designed around your world</h2>
                <p class="vq-heading__desc">
                  VisioQ provides end-to-end ELV, security, audiovisual, and physical security solutions for commercial,
                  government, and residential environments across Qatar.
                </p>
              </div>
              <div class="vq-actions">
                <a href="${ctx.link("/about")}" class="vq-btn vq-btn--primary vq-btn--lg">
                  About Us
                  <img src="${ctx.img("icons/about-arrow.svg")}" alt="" width="16" height="16" class="vq-btn__icon">
                </a>
                <a href="${ctx.asset("files/visioq-profile.pdf")}" download="VisioQ Profile.pdf" class="vq-btn vq-btn--ghost vq-btn--lg">
                  View Company Profile
                  <img src="${ctx.img("icons/company-profile.svg")}" alt="" width="16" height="16" class="vq-btn__icon">
                </a>
              </div>
            </div>
            <figure class="vq-company__media">
              <img src="${ctx.img("home/company.jpg")}" alt="VisioQ engineers at work in Doha" loading="lazy">
              <figcaption class="vq-company__caption">VisioQ Operations - Doha, Qatar</figcaption>
            </figure>
          </div>

          <div class="vq-principles">
            ${HOME_PRINCIPLES.map((p) => `<article class="vq-card vq-principle">
              <div class="vq-icon-box"><img src="${ctx.img(`icons/${p.icon}.svg`)}" alt="" width="22" height="22"></div>
              <div class="vq-principle__body">
                <h3 class="vq-principle__title">${esc(p.title)}</h3>
                <p class="vq-principle__text">${esc(p.text)}</p>
              </div>
            </article>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeSolutions(ctx) {
  return `
      <section class="vq-section vq-section--alt">
        <img src="${ctx.img("decor/solutions-ellipse.svg")}" alt="" class="vq-decor vq-decor--solutions" aria-hidden="true">
        <div class="vq-wrap vq-solutions">
          <div class="vq-heading-row">
            <div class="vq-heading">
              <p class="vq-eyebrow">What We Do</p>
              <h2 class="vq-heading__title">Four disciplines. One accountable partner.</h2>
              <p class="vq-heading__desc">
                Plan, deploy, and support every layer of your technology and security environment with one specialist team.
              </p>
            </div>
            <a href="${ctx.link("/services/security")}" class="vq-text-link">
              Explore all services
              <img src="${ctx.img("icons/arrow-right-lime.svg")}" alt="" width="17" height="17">
            </a>
          </div>

          <div class="vq-solutions__grid">
            ${SOLUTIONS.map((s) => `<a href="${ctx.link(`/services/${s.key}`)}" class="vq-card vq-solution">
              <div class="vq-solution__media">
                <img src="${ctx.img(`home/solution-${s.key}.jpg`)}" alt="" loading="lazy">
              </div>
              <div class="vq-solution__body">
                <div class="vq-solution__heading">
                  <div class="vq-icon-box vq-icon-box--sm"><img src="${ctx.img(`icons/solution-${s.key}.svg`)}" alt="" width="22" height="22"></div>
                  <h3 class="vq-solution__title">${esc(s.title)}</h3>
                  <p class="vq-solution__desc">${esc(s.text)}</p>
                </div>
                <div class="vq-solution__footer">
                  <p class="vq-solution__list">${esc(s.list)}</p>
                  <img src="${ctx.img("icons/arrow-up-right-lime.svg")}" alt="" width="18" height="18" class="vq-solution__arrow">
                </div>
              </div>
            </a>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeCredentials(ctx) {
  return `
      <section class="vq-section">
        <img src="${ctx.img("decor/credentials-ellipse.svg")}" alt="" class="vq-decor vq-decor--credentials" aria-hidden="true">
        <div class="vq-wrap vq-credentials">
          <div class="vq-credentials__intro">
            <div class="vq-heading">
              <p class="vq-eyebrow">Approvals &amp; Certifications</p>
              <h2 class="vq-heading__title">Credentials that stand up to scrutiny</h2>
            </div>
            <p class="vq-heading__desc">
              Our approvals reflect disciplined processes, qualified engineers, and a commitment to Qatar's security and
              quality standards.
            </p>
          </div>
          <div class="vq-credentials__list">
            ${HOME_CREDENTIALS.map((c) => `<article class="vq-card vq-credential">
              <div class="vq-seal">${c.seal}</div>
              <div class="vq-credential__copy">
                <h3 class="vq-credential__title">${esc(c.title)}</h3>
                <p class="vq-credential__sub">${esc(c.sub)}</p>
              </div>
              <p class="vq-verified">
                <img src="${ctx.img("icons/verified.svg")}" alt="" width="14" height="14">
                Verified
              </p>
            </article>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeWhy(ctx) {
  return `
      <section class="vq-why">
        <img src="${ctx.img("decor/why-ellipse-lg.svg")}" alt="" class="vq-decor vq-decor--why-lg" aria-hidden="true">
        <img src="${ctx.img("decor/why-ellipse-sm.svg")}" alt="" class="vq-decor vq-decor--why-sm" aria-hidden="true">
        <div class="vq-wrap--flush">
          <div class="vq-why__media">
            <figure class="vq-why__image">
              <img src="${ctx.img("home/why.jpg")}" alt="VisioQ engineer commissioning a network cabinet on site in Doha" loading="lazy">
              <figcaption class="vq-why__tag">Real Project Photography</figcaption>
            </figure>
          </div>
          <div class="vq-why__content">
            <div class="vq-heading">
              <p class="vq-eyebrow">Why VisioQ</p>
              <h2 class="vq-heading__title vq-heading__title--sm">One team from first drawing to final handover</h2>
              <p class="vq-heading__desc vq-heading__desc--sm">
                Clear ownership, practical engineering, and dependable aftercare keep your project moving and your systems
                performing.
              </p>
            </div>
            <div class="vq-reasons">
              ${REASONS.map((r) => `<div class="vq-card vq-reason">
                <p class="vq-reason__value">${r.value}</p>
                <div class="vq-reason__copy">
                  <h3 class="vq-reason__title">${esc(r.title)}</h3>
                  <p class="vq-reason__text">${esc(r.text)}</p>
                </div>
              </div>`).join("\n              ")}
            </div>
            <p class="vq-promise">
              <img src="${ctx.img("icons/shield-check.svg")}" alt="" width="18" height="18">
              Survey → Design → Install → Test → Support
            </p>
          </div>
        </div>
      </section>`;
}

function homeMedia(ctx) {
  return `
      <section class="vq-section">
        <img src="${ctx.img("decor/media-ellipse.svg")}" alt="" class="vq-decor vq-decor--media" aria-hidden="true">
        <div class="vq-wrap vq-media">
          <div class="vq-heading-row">
            <div class="vq-heading">
              <p class="vq-eyebrow">Media</p>
              <h2 class="vq-heading__title">Projects, insights, and field notes</h2>
              <p class="vq-heading__desc">
                A closer look at the systems we deliver and the practical thinking behind them.
              </p>
            </div>
            <a href="${ctx.link("/media/news")}" class="vq-text-link">
              View all media
              <img src="${ctx.img("icons/arrow-right-lime.svg")}" alt="" width="17" height="17">
            </a>
          </div>
          <div class="vq-media__list">
            ${HOME_MEDIA.map((m) => `<a href="${ctx.link(m.to)}" class="vq-card vq-media-card">
              <div class="vq-media-card__thumb">
                <img src="${ctx.img(m.image)}" alt="" loading="lazy">
                <span class="vq-type-badge vq-type-badge--${m.type}">${m.badge}</span>
              </div>
              <div class="vq-media-card__body">
                <h3 class="vq-media-card__title">${esc(m.title)}</h3>
                <div class="vq-media-card__meta">
                  <span>${esc(m.meta)}</span>
                  <img src="${ctx.img("icons/media-arrow.svg")}" alt="" width="16" height="16">
                </div>
              </div>
            </a>`).join("\n            ")}
          </div>
        </div>
      </section>`;
}

function homeQuote(ctx) {
  const items = [
    { icon: "map-pin", label: "Visit us", value: address() },
    { icon: "phone", label: "Call us", value: CONTACT.phone, href: CONTACT.phoneHref },
    { icon: "mail", label: "Email us", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: "clock", label: "Working hours", value: "Sun-Thu, 8:00-17:00" },
  ];
  return `
      <section class="vq-section vq-section--alt vq-quote-section" id="quote">
        <img src="${ctx.img("decor/contact-ellipse.svg")}" alt="" class="vq-decor vq-decor--contact" aria-hidden="true">
        <div class="vq-wrap">
          <div class="vq-contact-details">
            <div class="vq-heading">
              <p class="vq-eyebrow">Start a Conversation</p>
              <h2 class="vq-heading__title vq-heading__title--sm">Tell us what you need to secure, connect, or improve</h2>
              <p class="vq-heading__desc vq-heading__desc--sm">
                Share a few project details and our team will get back to you with the right next step.
              </p>
            </div>
            <div class="vq-contact-list">
              ${items.map((c) => `<div class="vq-card vq-contact-item">
                <div class="vq-icon-box vq-icon-box--sm"><img src="${ctx.img(`icons/${c.icon}.svg`)}" alt="" width="20" height="20"></div>
                <div class="vq-contact-item__copy">
                  <p class="vq-contact-item__label">${c.label}</p>
                  ${c.href
                    ? `<a href="${c.href}" class="vq-contact-item__value">${c.value}</a>`
                    : `<p class="vq-contact-item__value">${c.value}</p>`}
                </div>
              </div>`).join("\n              ")}
            </div>
            <p class="vq-response-note">
              <img src="${ctx.img("decor/status-dot.svg")}" alt="" width="8" height="8">
              Typical response within one business day
            </p>
          </div>

          <form class="vq-card vq-quote-form" data-mail-form data-subject="Quote request" data-subject-field="Service">
            <div class="vq-form-heading">
              <h3 class="vq-form-heading__title">Request a quote</h3>
              <p class="vq-form-heading__note">Fields marked with * are required.</p>
            </div>

            <div class="vq-form-row">
              <div class="vq-field">
                <label class="vq-field__label" for="quote-name">Full name *</label>
                <input id="quote-name" name="Name" class="vq-input" required placeholder="Your name" autocomplete="name">
              </div>
              <div class="vq-field">
                <label class="vq-field__label" for="quote-email">Work email *</label>
                <input id="quote-email" name="Email" type="email" class="vq-input" required placeholder="name@company.com" autocomplete="email">
              </div>
            </div>

            <div class="vq-form-row">
              <div class="vq-field">
                <label class="vq-field__label" for="quote-company">Company</label>
                <input id="quote-company" name="Company" class="vq-input" placeholder="Company name" autocomplete="organization">
              </div>
              <div class="vq-field">
                <label class="vq-field__label" for="quote-phone">Phone *</label>
                <input id="quote-phone" name="Phone" type="tel" class="vq-input" required placeholder="+974" autocomplete="tel">
              </div>
            </div>

            <div class="vq-field">
              <label class="vq-field__label" for="quote-service">Service interested in *</label>
              <div class="vq-select">
                <select id="quote-service" name="Service" class="vq-input" required>
                  ${serviceOptions("Select a solution")}
                </select>
                <img src="${ctx.img("icons/select-chevron.svg")}" alt="" width="14" height="14" class="vq-select__chevron">
              </div>
            </div>

            <div class="vq-field">
              <label class="vq-field__label" for="quote-details">Project details</label>
              <textarea id="quote-details" name="Project details" class="vq-input" placeholder="Briefly describe your site, goals, and timeline"></textarea>
            </div>

            <label class="vq-check">
              <input type="checkbox" required>
              I agree to be contacted about this enquiry.
            </label>

            <p class="vq-form-status vq-form-status--success" role="status" data-mail-status hidden></p>

            <div class="vq-submit-row">
              <p class="vq-submit-row__note">
                Your information is handled in line with our <a href="${ctx.link("/privacy-policy")}" class="vq-footer-link">privacy policy</a>.
              </p>
              <button type="submit" class="vq-btn vq-btn--primary vq-btn--form">
                Send Enquiry
                <img src="${ctx.img("icons/send-arrow.svg")}" alt="" width="16" height="16" class="vq-btn__icon">
              </button>
            </div>
          </form>
        </div>
      </section>`;
}

export function home(ctx) {
  return {
    seo: {
      title: "Security & Technology Solutions Qatar",
      description: "VisioQ — MOI SSD approved CCTV, access control, ELV, AV and physical security solutions across Qatar. 1000+ projects completed.",
    },
    html: [homeLoader, homeHero, homeTrust, homeCompany, homeSolutions, homeCredentials, homeWhy, homeMedia, homeQuote]
      .map((section) => section(ctx)).join("\n"),
  };
}

// ── About ────────────────────────────────────────────────────────────────────

const ABOUT_PRINCIPLES = [
  { title: "Our vision", text: "Safer, smarter, better-connected environments across Qatar." },
  { title: "Our mission", text: "Make complex technology clear, accountable, and dependable." },
  { title: "Quality policy", text: "Plan carefully, prove performance, and improve continuously." },
];
const ABOUT_CREDENTIALS = ["MOI SSD approved", "ICV certified", "ICA certified", "BQC certified", "ISO 9001:2015"];
const TIMELINE = [
  "2015 Established in Doha",
  "2018 Expanded integrated security",
  "2021 1000-project milestone",
  "2026 Four disciplines, one team",
];

export function about(ctx) {
  return {
    seo: {
      title: "About VisioQ",
      description: "Learn about VisioQ — Qatar's trusted security and technology partner. MOI SSD approved, ICV certified, 1000+ projects.",
    },
    html: `${pageHero(ctx, {
      image: "pages/about-hero.jpg",
      eyebrow: "About VisioQ",
      title: "Engineering confidence into every environment.",
      description: "A Qatar-based specialist integrating security, audiovisual, ELV, and physical security with one accountable team.",
    })}

      <section class="vq-about" id="${CONTENT_ID}">
        <div class="vq-wrap">
          <div class="vq-about__story">
            <div class="vq-panel">
              <p class="vq-panel__label">Who we are</p>
              <h2 class="vq-about__title">Local understanding. International standards.</h2>
              <p class="vq-about__text">
                VisioQ removes the gaps between consultants, contractors, products, and support. Our engineers stay close
                from first survey through handover and aftercare.
              </p>
            </div>
            <img src="${ctx.img("pages/about-team.jpg")}" alt="VisioQ engineers reviewing drawings on a Doha construction site" class="vq-about__team" loading="lazy">
          </div>

          <div class="vq-about__principles">
            ${ABOUT_PRINCIPLES.map((p) => `<div class="vq-panel vq-panel--outline">
              <h3 class="vq-about__principle-title">${esc(p.title)}</h3>
              <p class="vq-about__principle-text">${esc(p.text)}</p>
            </div>`).join("\n            ")}
          </div>

          <div class="vq-panel vq-about__credentials">
            <h2 class="vq-about__credentials-title">Credentials that stand up to scrutiny</h2>
            <p class="vq-about__credentials-list">${ABOUT_CREDENTIALS.join(" · ")}</p>
            <p class="vq-about__timeline">${TIMELINE.join(" → ")}</p>
          </div>
        </div>
      </section>
${quoteCta(ctx, { title: "Bring VisioQ into your next project" })}`,
  };
}

// ── Services (one page per entry in data/services.mjs) ───────────────────────

export function service(ctx, svc) {
  return {
    seo: svc.seo,
    html: `${pageHero(ctx, {
      image: svc.image,
      imageAlt: svc.name,
      eyebrow: svc.eyebrow,
      title: svc.title,
      description: svc.description,
      primary: { label: S.primaryCta, to: "/contact" },
      secondary: { label: S.secondaryCta, scrollTo: CONTENT_ID },
    })}

      <section class="vq-svc-trust" aria-label="Trusted in Qatar">
        <div class="vq-wrap">
          <p class="vq-svc-trust__text">
            ${S.trustLabel}
            <br>
            ${S.trustText}
          </p>
          <p class="vq-svc-trust__stats">
            ${S.stats.map((stat) => `<span>${stat}</span>`).join("")}
          </p>
        </div>
      </section>

      <section class="vq-blueprint" id="${CONTENT_ID}">
        <div class="vq-wrap">
          <div class="vq-blueprint__row">
            <div class="vq-panel vq-panel--tall">
              <p class="vq-panel__label">${esc(svc.challengeLabel)}</p>
              <p class="vq-panel__statement">${esc(svc.challenge)}</p>
            </div>
            <div class="vq-panel vq-panel--tall vq-panel--outcome">
              <p class="vq-panel__label">${S.outcomeLabel}</p>
              <p class="vq-panel__statement">${esc(svc.outcome)}</p>
            </div>
          </div>

          <div class="vq-blueprint__row">
            <div class="vq-panel vq-panel--taller vq-panel--outline">
              <p class="vq-panel__label">${S.capabilitiesLabel}</p>
              <p class="vq-panel__list">${svc.capabilities.map(esc).join(" · ")}</p>
            </div>
            <div class="vq-panel vq-panel--taller vq-panel--outline">
              <p class="vq-panel__label">${S.deliveryLabel}</p>
              <p class="vq-panel__list">${S.process.join(" → ")}</p>
              <p class="vq-panel__proof">${S.proof}</p>
            </div>
          </div>

          <div class="vq-blueprint__row">
            <div class="vq-panel vq-panel--context">
              <p class="vq-panel__label">${S.useCasesLabel}</p>
              <p class="vq-panel__text">${svc.useCases.map(esc).join(" · ")}</p>
            </div>
            <div class="vq-panel vq-panel--context">
              <p class="vq-panel__label">${S.relatedLabel}</p>
              <p class="vq-panel__text">${svc.related.map((r) => `<a href="${ctx.link(r.path)}">${esc(r.label)}</a>`).join(" · ")}</p>
            </div>
          </div>
        </div>
      </section>
${quoteCta(ctx, { eyebrow: S.ctaEyebrow, title: svc.ctaTitle, description: S.ctaDescription, button: S.ctaButton })}`,
  };
}

// ── Media ────────────────────────────────────────────────────────────────────

export function news(ctx) {
  return {
    seo: { title: "News & Events", description: "Latest news and events from VisioQ — Qatar's trusted security solutions provider." },
    html: `${pageHero(ctx, {
      image: "pages/news-hero.jpg",
      eyebrow: "News & Events",
      title: "Projects, insights, and field notes.",
      description: "What we deliver, what we learn, and where to meet the VisioQ team.",
    })}

      <section class="vq-listing" id="${CONTENT_ID}" data-filterable>
        <div class="vq-wrap">
          <div class="vq-listing__header">
            <h2 class="vq-listing__title">Latest updates</h2>
            ${filters(NEWS_FILTERS, "Filter updates")}
          </div>

          <div class="vq-card-grid" data-filter-list>
            ${NEWS.map((n) => `<article class="vq-note-card" data-type="${n.type}">
              <p class="vq-note-card__meta">${n.tag} · ${n.date}</p>
              <h3 class="vq-note-card__title">${esc(n.title)}</h3>
              <p class="vq-note-card__foot">Read field note ↗</p>
            </article>`).join("\n            ")}
          </div>

          <div class="vq-empty">
            <p class="vq-empty__title">No more updates match these filters</p>
            <p class="vq-empty__text" data-filter-all>Subscribe in the footer for the next VisioQ field note.</p>
            <p class="vq-empty__text" data-filter-some hidden>
              <button type="button" class="vq-empty__reset" data-filter-reset>Reset filters</button>
              or subscribe for the next VisioQ field note.
            </p>
          </div>
        </div>
      </section>
${quoteCta(ctx, { title: "Have a project worth discussing?" })}`,
  };
}

export function projects(ctx) {
  return {
    seo: { title: "Our Projects", description: "1000+ completed security and technology projects across Qatar by VisioQ." },
    html: `${pageHero(ctx, {
      image: "pages/projects-hero.jpg",
      eyebrow: "Projects",
      title: "Integrated systems, proven in the real world.",
      description: "Selected environments where VisioQ engineering creates measurable operational confidence.",
    })}

      <div data-filterable>
      <section class="vq-project-stats" aria-label="Project statistics">
        <div class="vq-wrap">
          <p class="vq-project-stats__values">
            ${PROJECT_STATS.map((s) => `<span>${s}</span>`).join("")}
          </p>
          ${filters(PROJECT_FILTERS, "Filter projects", " vq-filters--soft")}
        </div>
      </section>

      <section class="vq-listing" id="${CONTENT_ID}">
        <div class="vq-wrap">
          <div class="vq-card-grid" data-filter-list>
            ${PROJECTS.map((p) => `<article class="vq-note-card vq-note-card--case" data-type="${p.discipline}">
              <p class="vq-note-card__meta">${esc(p.sector)}</p>
              <h3 class="vq-note-card__title">${esc(p.title)}</h3>
              <p class="vq-note-card__foot">${esc(p.summary)}</p>
            </article>`).join("\n            ")}
          </div>
        </div>
      </section>
      </div>
${quoteCta(ctx, { title: "Let’s make your project the next case study" })}`,
  };
}

// ── Contact ──────────────────────────────────────────────────────────────────

const SUPPORT_ROUTES = [
  "Sales enquiries · Plan a new system",
  "Technical support · Help with an installed system",
  "Project coordination · Connect with delivery",
];

export function contact(ctx) {
  return {
    seo: {
      title: "Contact Us",
      description: "Get in touch with VisioQ's security experts in Doha, Qatar. Free consultation for CCTV, access control, and ELV solutions.",
    },
    html: `${pageHero(ctx, {
      image: "pages/contact-hero.jpg",
      eyebrow: "Contact Us",
      title: "Tell us what you need to secure, connect, or improve.",
      description: "The right VisioQ specialist will respond within one business day.",
      primary: { label: "Request a consultation ↗", scrollTo: "enquiry" },
      secondary: { label: "Explore capabilities", to: "/services/security" },
    })}

      <section class="vq-contact-page">
        <div class="vq-wrap">
          <div class="vq-contact-page__details">
            <h2 class="vq-contact-page__title">Local team. Direct answers.</h2>
            <div class="vq-contact-page__lines">
              <p>${address()}</p>
              <p><a href="${CONTACT.phoneHref}">${CONTACT.phone}</a></p>
              <p><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
              <p>${CONTACT.hours}</p>
            </div>
            <div class="vq-map vq-map--embed">
              <iframe class="vq-map__frame" title="Map showing the VisioQ office in Doha" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=${CONTACT.mapPin}&amp;z=17&amp;output=embed"></iframe>
              <a class="vq-map__caption" href="${CONTACT.mapLink}" target="_blank" rel="noopener">VisioQ · Doha, Qatar — open in Google Maps</a>
            </div>
          </div>

          <form class="vq-inquiry" id="enquiry" data-mail-form data-subject="Website enquiry" data-subject-field="Service">
            <h2 class="vq-inquiry__title">Start an enquiry</h2>

            <label class="vq-sr-only" for="enquiry-name">Full name</label>
            <input id="enquiry-name" name="Name" class="vq-input vq-input--quiet" required placeholder="Full name *" autocomplete="name">

            <label class="vq-sr-only" for="enquiry-email">Work email</label>
            <input id="enquiry-email" name="Email" type="email" class="vq-input vq-input--quiet" required placeholder="Work email *" autocomplete="email">

            <label class="vq-sr-only" for="enquiry-company">Company and phone</label>
            <input id="enquiry-company" name="Company and phone" class="vq-input vq-input--quiet" placeholder="Company and phone">

            <label class="vq-sr-only" for="enquiry-service">Service interested in</label>
            <div class="vq-select">
              <select id="enquiry-service" name="Service" class="vq-input vq-input--quiet" required>
                  ${serviceOptions("Service interested in *")}
              </select>
              <img src="${ctx.img("icons/select-chevron.svg")}" alt="" width="14" height="14" class="vq-select__chevron">
            </div>

            <label class="vq-sr-only" for="enquiry-details">Project details</label>
            <textarea id="enquiry-details" name="Project details" class="vq-input vq-input--quiet" placeholder="Project details"></textarea>

            <p class="vq-form-status vq-form-status--success" role="status" data-mail-status hidden></p>

            <button type="submit" class="vq-btn vq-btn--primary">Send enquiry ↗</button>
          </form>
        </div>
      </section>

      <section class="vq-support" aria-label="Support routes">
        <div class="vq-wrap">
          ${SUPPORT_ROUTES.map((route) => `<p class="vq-support__item">${route}</p>`).join("\n          ")}
        </div>
      </section>`,
  };
}

// ── Privacy policy ───────────────────────────────────────────────────────────

const POLICY = [
  {
    title: "Information we collect",
    body: [
      ["Personal Information", "When you contact us or submit an enquiry through our website, we may collect personal information including your full name, email address, phone number, company name, and the nature of your enquiry."],
      ["Usage Data", "We automatically collect certain information when you visit our website, such as your IP address, browser type, pages visited, time spent on pages, and referring URLs. This data is used solely to improve website performance and user experience."],
      ["Communication Data", "If you contact us by email or through our contact form, we retain those communications to respond to your enquiry and for quality assurance purposes."],
    ],
  },
  {
    title: "How we use your information",
    body: [
      ["Service Delivery", "We use your information to respond to enquiries, provide quotations, deliver our security and technology solutions, and manage our client relationships."],
      ["Communication", "With your consent, we may send you updates about our services, project news, or relevant industry information. You can opt out at any time by contacting us."],
      ["Legal Compliance", "We may use your information to comply with applicable laws and regulations in the State of Qatar, including those issued by the Ministry of Interior (MOI)."],
    ],
  },
  {
    title: "Data sharing and disclosure",
    body: [
      ["No Sale of Data", "VisioQ W.L.L. does not sell, trade, or rent your personal information to third parties under any circumstances."],
      ["Trusted Partners", "We may share limited information with trusted service partners (e.g. technology vendors, logistics providers) strictly for the purpose of delivering our services. All partners are bound by confidentiality agreements."],
      ["Legal Requirements", "We may disclose your information if required by law, court order, or governmental authority in Qatar, or to protect the rights, property, or safety of VisioQ, its clients, or the public."],
    ],
  },
  {
    title: "Data security",
    body: [
      ["Security Measures", "We implement appropriate technical and organisational measures to protect your personal data against unauthorised access, alteration, disclosure, or destruction. Our systems are regularly reviewed and updated."],
      ["Data Retention", "We retain your personal information only for as long as necessary to fulfil the purposes outlined in this policy, or as required by applicable Qatari law. Once no longer needed, data is securely deleted."],
    ],
  },
  {
    title: "Your rights",
    body: [
      ["Access & Correction", "You have the right to request access to the personal information we hold about you, and to request corrections if any information is inaccurate or incomplete."],
      ["Deletion", "You may request the deletion of your personal data at any time, subject to any legal obligations we may have to retain certain records."],
      ["Withdrawal of Consent", "Where processing is based on your consent, you have the right to withdraw that consent at any time without affecting the lawfulness of processing carried out prior to withdrawal."],
    ],
  },
  {
    title: "Cookies",
    body: [
      ["What Are Cookies", "Our website may use cookies — small text files stored on your device — to enhance your browsing experience and analyse website traffic. Cookies do not contain personally identifiable information."],
      ["Managing Cookies", "You can control or disable cookies through your browser settings. Note that disabling cookies may affect the functionality of certain parts of our website."],
    ],
  },
];

export function privacy(ctx) {
  return {
    seo: {
      title: "Privacy Policy",
      description: "VisioQ W.L.L. Privacy Policy — how we collect, use, and protect your personal information in Qatar.",
    },
    html: `${pageHero(ctx, {
      image: "pages/privacy-hero.jpg",
      eyebrow: "Legal",
      title: "Privacy Policy",
      description: "How VisioQ collects, uses, protects, and respects personal information.",
    })}

      <section class="vq-policy" id="${CONTENT_ID}">
        <div class="vq-wrap">
          <aside class="vq-policy__summary">
            <p class="vq-policy__updated">Updated · June 2026</p>
            <p class="vq-policy__lead">Privacy is part of responsible service delivery.</p>
            <div class="vq-policy__contact">
              <p>Questions: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
              <p><a href="${CONTACT.phoneHref}">${CONTACT.phone}</a></p>
            </div>
          </aside>

          <div class="vq-policy__sections">
            ${POLICY.map((section, i) => `<article class="vq-policy__section">
              <h2 class="vq-policy__title">${i + 1}. ${esc(section.title)}</h2>
              ${section.body.map(([heading, text]) =>
                `<p class="vq-policy__text"><strong>${esc(heading)}.</strong> ${esc(text)}</p>`).join("\n              ")}
            </article>`).join("\n            ")}

            <article class="vq-policy__section">
              <h2 class="vq-policy__title">${POLICY.length + 1}. Contact and updates</h2>
              <p class="vq-policy__text">
                If you have any questions, concerns, or requests regarding this Privacy Policy or the way we handle your
                personal data, contact ${esc(CONTACT.company)}, ${esc(ADDRESS_ONE_LINE)} · ${CONTACT.phone} ·
                <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> · or use our <a href="${ctx.link("/contact")}">contact page</a>.
              </p>
              <p class="vq-policy__text">
                VisioQ W.L.L. reserves the right to update this Privacy Policy at any time. Changes will be published on this
                page with an updated effective date. Continued use of our website after any changes constitutes your
                acceptance of the revised policy. Last updated and effective from June 2026.
              </p>
            </article>
          </div>
        </div>
      </section>`,
  };
}

// ── Client portal preview (layout from Dashboard.pdf, sample data only) ──────

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  projects: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18M11 12v2h2v-2"/>',
  requests: '<path d="M5 13v-2a7 7 0 0 1 14 0v2"/><rect x="3" y="12" width="4" height="6" rx="1.5"/><rect x="17" y="12" width="4" height="6" rx="1.5"/><path d="M19 18v1a3 3 0 0 1-3 3h-3"/>',
  invoices: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h6M9 14h6M9 17h3"/>',
  documents: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>',
  reports: '<path d="M4 20h16M7 20v-6M12 20V9M17 20v-9"/><circle cx="17" cy="6" r="2.5"/>',
  users: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/>',
  support: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  settings: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  check: '<path d="m6 12 4 4 8-8"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
};

const icon = (name, size = 22) =>
  `<svg class="pt-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const PORTAL_NAV = [
  ["dashboard", "Dashboard"], ["projects", "Projects"], ["requests", "Service Requests"], ["invoices", "Invoices"],
  ["documents", "Documents"], ["reports", "Reports"], ["users", "Users"], ["support", "Support"], ["settings", "Settings"],
];

const PORTAL_KPIS = [
  { tone: "blue", icon: "projects", value: "08", label: "Active Projects" },
  { tone: "red", icon: "requests", value: "03", label: "Open Requests", note: "2 require attention", noteTone: "red" },
  { tone: "green", icon: "invoices", value: "05", label: "Resolved Requests" },
  { tone: "purple", icon: "invoices", value: "02", label: "Pending Invoices", note: "QAR 24,850" },
];

const PORTAL_PROJECTS = [
  { image: "west-bay", name: "West Bay HQ", type: "ELV Installation", progress: 78, due: "Due 24 Oct 2026" },
  { image: "al-waab", name: "Al Waab Mall", type: "CCTV & Access Control", progress: 45, due: "Due 12 Oct 2026" },
  { image: "aspire", name: "Aspire Tower", type: "Network Infrastructure", progress: 25, due: "Due 05 Dec 2026" },
];

const PORTAL_ACTIVITY = [
  { tone: "green", icon: "check", title: "Ticket #VR-0245 resolved", text: "CCTV camera issue at Main Entrance", time: "20 Aug 2026 • 10:24 AM" },
  { tone: "purple", icon: "invoices", title: "Invoice #INV-0132 paid", text: "QAR 12,500", time: "19 Aug 2026 • 09:15 AM" },
  { tone: "blue", icon: "projects", title: "Project West Bay HQ updated", text: "Site inspection completed", time: "17 Aug 2026 • 04:40 PM" },
  { tone: "red", icon: "user", title: "Ticket #VR-0248 assigned", text: "Access control not responding", time: "14 Aug 2026 • 11:30 AM" },
];

const PORTAL_QUICK = [
  { tone: "green", icon: "plus", label: "New Request" },
  { tone: "blue", icon: "projects", label: "My Projects" },
  { tone: "purple", icon: "invoices", label: "My Invoices" },
  { tone: "pink", icon: "documents", label: "Documents" },
  { tone: "red", icon: "requests", label: "Contact Support" },
];

const PORTAL_REQUESTS = [
  { id: "#VR-0248", text: "CCTV camera not working", status: "Open", statusTone: "red", priority: "High", priorityTone: "red" },
  { id: "#VR-0246", text: "Network slow in B1 area", status: "In Progress", statusTone: "pink", priority: "Medium", priorityTone: "pink" },
  { id: "#VR-0243", text: "AC not cooling in Server room", status: "In Progress", statusTone: "pink", priority: "Medium", priorityTone: "pink" },
];

const PORTAL_INVOICES = [
  { id: "INV-0135", period: "March 2026", amount: "QAR 8,750", due: "Overdue", tone: "red" },
  { id: "INV-0136", period: "August 2026", amount: "QAR 6,400", due: "Due in 7 days", tone: "pink" },
  { id: "INV-0138", period: "August 2026", amount: "QAR 9,700", due: "Due in 21 days", tone: "muted" },
];

const PORTAL_SYSTEMS = [
  ["CCTV System", "Operational", "green"], ["Access Control", "Operational", "green"],
  ["Network", "Operational", "green"], ["AV System", "Maintenance", "purple"],
];

const viewAll = `<a href="#" class="pt-view-all">View all <span aria-hidden="true">→</span></a>`;

export function portal(ctx) {
  return `<!DOCTYPE html>
<!-- Generated by site-src/build.mjs — edit the sources there, not this file. -->
<html lang="en">
  <head>
    ${head(ctx, {
      title: "Client Portal Preview",
      description: "A design preview of the VisioQ client portal dashboard. All figures shown are sample data.",
    }, ["css/portal.css"])}
    <meta name="robots" content="noindex">
  </head>
  <body class="pt-body">
    <aside class="pt-sidebar">
      <a href="${ctx.link("/")}" class="pt-logo" aria-label="VisioQ website">
        <img src="${ctx.img("brand/logo.png")}" alt="VisioQ" width="100" height="51">
      </a>
      <p class="pt-sidebar__label">Client Portal</p>
      <nav class="pt-nav" aria-label="Portal">
        ${PORTAL_NAV.map(([key, label], i) =>
          `<a href="#" class="pt-nav__link${i === 0 ? " is-active" : ""}"${i === 0 ? ' aria-current="page"' : ""}>${icon(key)}<span>${label}</span></a>`).join("\n        ")}
      </nav>
      <div class="pt-user">
        <span class="pt-avatar">JD</span>
        <div>
          <p class="pt-user__name">John Doe</p>
          <p class="pt-user__org">ABC Company</p>
        </div>
      </div>
    </aside>

    <div class="pt-main">
      <p class="pt-preview-note">
        Design preview with sample data — nothing on this page is connected to a live account.
        <a href="${ctx.link("/")}">Back to website</a>
      </p>

      <header class="pt-topbar">
        <label class="pt-search">
          ${icon("search", 20)}
          <span class="pt-sr-only">Search</span>
          <input type="search" placeholder="Search projects, requests, invoices...">
        </label>
        <div class="pt-topbar__right">
          <button type="button" class="pt-bell" aria-label="3 notifications">${icon("bell", 20)}<span class="pt-bell__count">3</span></button>
          <button type="button" class="pt-account">ABC Company W.L.L. ${icon("chevron", 18)}</button>
        </div>
      </header>

      <div class="pt-content">
        <div class="pt-primary">
          <div class="pt-greeting">
            <div>
              <h1 class="pt-greeting__title">Good morning, ABC Company</h1>
              <p class="pt-greeting__sub">Here's what's happening across your account.</p>
            </div>
            <p class="pt-date">Tuesday, 18 Aug 2026 ${icon("calendar", 22)}</p>
          </div>

          <div class="pt-kpis">
            ${PORTAL_KPIS.map((k) => `<article class="pt-card pt-kpi pt-tone-${k.tone}">
              <span class="pt-bubble">${icon(k.icon, 24)}</span>
              <p class="pt-kpi__value">${k.value}</p>
              <p class="pt-kpi__label">${k.label}</p>
              <p class="pt-kpi__note${k.noteTone ? ` pt-text-${k.noteTone}` : ""}">${k.note || "&nbsp;"}</p>
              ${viewAll}
            </article>`).join("\n            ")}
          </div>

          <div class="pt-row">
            <section class="pt-card pt-panel pt-panel--wide">
              <div class="pt-panel__head"><h2>Active Projects</h2>${viewAll}</div>
              ${PORTAL_PROJECTS.map((p) => `<div class="pt-project">
                <img src="${ctx.img(`portal/${p.image}.jpg`)}" alt="" width="80" height="62" loading="lazy">
                <div class="pt-project__body">
                  <div class="pt-project__top">
                    <div>
                      <p class="pt-project__name">${esc(p.name)}</p>
                      <p class="pt-project__type">${esc(p.type)}</p>
                    </div>
                    <p class="pt-project__pct">${p.progress}%</p>
                    <div class="pt-project__state">
                      <p>In Progress <span class="pt-dot pt-bg-blue"></span></p>
                      <p class="pt-project__due">${p.due}</p>
                    </div>
                  </div>
                  <div class="pt-progress" role="progressbar" aria-valuenow="${p.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(p.name)} progress">
                    <span style="width: ${p.progress}%"></span>
                  </div>
                </div>
              </div>`).join("\n              ")}
            </section>

            <section class="pt-card pt-panel">
              <div class="pt-panel__head pt-panel__head--rule"><h2>Recent Activity</h2>${viewAll}</div>
              ${PORTAL_ACTIVITY.map((a) => `<div class="pt-activity pt-tone-${a.tone}">
                <span class="pt-bubble pt-bubble--sm">${icon(a.icon, 16)}</span>
                <div>
                  <p class="pt-activity__title">${esc(a.title)}</p>
                  <p class="pt-activity__text">${esc(a.text)}</p>
                  <p class="pt-activity__text">${a.time}</p>
                </div>
              </div>`).join("\n              ")}
            </section>
          </div>

          <div class="pt-row">
            <section class="pt-card pt-panel pt-panel--wide">
              <div class="pt-panel__head"><h2>Quick Access</h2></div>
              <div class="pt-quick">
                ${PORTAL_QUICK.map((q) => `<a href="#" class="pt-quick__item pt-tone-${q.tone}">
                  <span class="pt-quick__tile"><span class="pt-quick__icon">${icon(q.icon, 22)}</span></span>
                  ${q.label}
                </a>`).join("\n                ")}
              </div>
            </section>

            <a href="${ctx.link("/about")}" class="pt-promo">
              <svg class="pt-promo__field" viewBox="0 0 220 120" aria-hidden="true">
                <path d="M30 -40 A82 82 0 0 0 194 -40" fill="none" stroke="#cbf200" stroke-width="34"/>
                <path d="M163 46 L190 22 L212 47 L189 78 Z" fill="#cbf200"/>
                <path d="M160 16 L182 41" stroke="#11190c" stroke-width="6"/>
              </svg>
              <p class="pt-promo__text">One Partner.<br>Complete Solutions.<br>Total Confidence.</p>
              <p class="pt-promo__link">Learn more about VisioQ <span aria-hidden="true">→</span></p>
            </a>
          </div>
        </div>

        <aside class="pt-aside">
          <section class="pt-help">
            <p class="pt-help__eyebrow">Need help?</p>
            <h2 class="pt-help__title">Raise a service request</h2>
            <p class="pt-help__text">Report an issue, request maintenance or get technical support.</p>
            <a href="${ctx.link("/contact")}" class="pt-help__btn">+ New Service Request</a>
          </section>

          <section class="pt-card pt-list">
            <div class="pt-list__head"><h2>Open Requests</h2>${viewAll}</div>
            ${PORTAL_REQUESTS.map((r) => `<div class="pt-list__row">
              <div>
                <p class="pt-list__title">${r.id}</p>
                <p class="pt-list__text">${esc(r.text)}</p>
              </div>
              <div class="pt-list__end">
                <span class="pt-pill pt-pill-${r.statusTone}">${r.status}</span>
                <span class="pt-text-${r.priorityTone}">${r.priority}</span>
              </div>
            </div>`).join("\n            ")}
          </section>

          <section class="pt-card pt-list">
            <div class="pt-list__head"><h2>Pending Invoices</h2>${viewAll}</div>
            ${PORTAL_INVOICES.map((inv) => `<div class="pt-list__row">
              <div>
                <p class="pt-list__title">${inv.id}</p>
                <p class="pt-list__text">${inv.period}</p>
              </div>
              <div class="pt-list__end">
                <span class="pt-list__amount">${inv.amount}</span>
                <span class="pt-text-${inv.tone}">${inv.due}</span>
              </div>
            </div>`).join("\n            ")}
          </section>

          <section class="pt-card pt-list">
            <div class="pt-list__head"><h2>System Status</h2>${viewAll}</div>
            ${PORTAL_SYSTEMS.map(([name, state, tone]) => `<div class="pt-list__row pt-list__row--slim">
              <p class="pt-list__text">${name}</p>
              <p class="pt-text-${tone}"><span class="pt-dot pt-bg-${tone}"></span> ${state}</p>
            </div>`).join("\n            ")}
          </section>
        </aside>
      </div>
    </div>

    <script src="${ctx.asset("js/site.js")}" defer></script>
  </body>
</html>
`;
}
