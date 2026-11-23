// Shared page shell: <head>, header (nav + mobile drawer), footer, WhatsApp button.

import {
  ADDRESS_ONE_LINE, CONTACT, FOOTER_COLUMNS, LEGAL_LINKS, MEDIA_LINKS, NAV_ITEMS, SERVICE_GROUPS, SOCIALS,
} from "./data/site.mjs";

// Where the "Login" button goes. On a Frappe site this is the normal login page.
export const LOGIN_URL = "/login";

// The theme a first-time visitor sees: "light" (white) or "dark" (black).
// After that the site remembers whichever one they pick with the header button.
export const DEFAULT_THEME = "light";

// Runs in <head> before the page is drawn, so the saved theme never flashes.
const themeScript = `<script>
      (function () {
        var theme = "${DEFAULT_THEME}";
        try { theme = localStorage.getItem("vq-theme") || theme; } catch (e) {}
        document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
      })();
    </script>`;

const themeIcons = (cls) => `<svg class="${cls}__moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
            <svg class="${cls}__sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;

// The white/black theme button. js/site.js wires up every [data-theme-toggle].
export const themeToggle = (cls) => `<button type="button" class="${cls}" data-theme-toggle aria-label="Switch to black theme">
            ${themeIcons(cls)}
          </button>`;

export const esc = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const address = (withCity = true) =>
  (withCity ? [...CONTACT.addressLines, CONTACT.city] : CONTACT.addressLines).map(esc).join("<br>");

const isActive = (route, item) =>
  item.path === "/" ? route === "/" : route.startsWith(item.path || item.match);

const activeClass = (on) => (on ? " is-active" : "");

function servicesMenu(ctx) {
  return SERVICE_GROUPS.map((group) => `
            <div class="vq-menu__group">
              <a href="${ctx.link(group.path)}" class="vq-menu__title">${esc(group.label)}</a>
              ${group.items.map((item) =>
                `<a href="${ctx.link(item.path)}" class="vq-menu__link${activeClass(ctx.route === item.path)}">${esc(item.label)}</a>`).join("\n              ")}
            </div>`).join("");
}

function mediaMenu(ctx) {
  return MEDIA_LINKS.map((item) =>
    `<a href="${ctx.link(item.path)}" class="vq-menu__link${activeClass(ctx.route === item.path)}">${esc(item.label)}</a>`).join("\n            ");
}

function loginButton(ctx, extraClass) {
  return `<div class="vq-header__actions ${extraClass}">
            <a href="${LOGIN_URL}" class="vq-btn vq-btn--primary vq-header__btn">
              Login
              <img src="${ctx.img("icons/login.svg")}" alt="" width="14" height="14" class="vq-btn__icon">
            </a>
          </div>`;
}

function header(ctx) {
  const chevron = `<img src="${ctx.img("icons/chevron-down.svg")}" alt="" width="12" height="12" class="vq-nav__chevron">`;

  const nav = NAV_ITEMS.map((item) => {
    const active = activeClass(isActive(ctx.route, item));
    if (!item.key) {
      return `
            <div class="vq-nav__item">
              <a href="${ctx.link(item.path)}" class="vq-nav__link${active}">${esc(item.label)}</a>
            </div>`;
    }
    const menu = item.key === "services"
      ? `<div class="vq-menu vq-menu--mega">${servicesMenu(ctx)}
            </div>`
      : `<div class="vq-menu vq-menu--list">
            ${mediaMenu(ctx)}
            </div>`;
    return `
            <div class="vq-nav__item" data-menu>
              <button type="button" class="vq-nav__link${active}" aria-expanded="false" aria-haspopup="true">
                ${esc(item.label)}
                ${chevron}
              </button>
              ${menu}
            </div>`;
  }).join("");

  const drawer = NAV_ITEMS.map((item) => {
    const active = activeClass(isActive(ctx.route, item));
    if (!item.key) {
      return `
          <a href="${ctx.link(item.path)}" class="vq-drawer__link${active}">${esc(item.label)}</a>`;
    }
    const group = item.key === "services"
      ? SERVICE_GROUPS.map((g) => `
              <div>
                <a href="${ctx.link(g.path)}" class="vq-menu__title">${esc(g.label)}</a>
                ${g.items.map((sub) =>
                  `<a href="${ctx.link(sub.path)}" class="vq-menu__link${activeClass(ctx.route === sub.path)}">${esc(sub.label)}</a>`).join("\n                ")}
              </div>`).join("")
      : `
              ${mediaMenu(ctx)}`;
    return `
          <div data-drawer-section>
            <button type="button" class="vq-drawer__link${active}" aria-expanded="false">
              ${esc(item.label)}
              ${chevron}
            </button>
            <div class="vq-drawer__group" hidden>${group}
            </div>
          </div>`;
  }).join("");

  return `
    <header class="vq-header${ctx.route === "/" ? "" : " vq-header--solid"}" data-header>
      <div class="vq-header__inner">
        <div class="vq-header__bar">
          <a href="${ctx.link("/")}" class="vq-logo" aria-label="VisioQ home">
            <img src="${ctx.img("brand/logo.png")}" alt="VisioQ" width="112" height="57">
          </a>

          <nav class="vq-nav" aria-label="Primary">${nav}
          </nav>

          <div class="vq-header__end">
          ${themeToggle("vq-theme-toggle")}

          ${loginButton(ctx, "vq-header__actions--desktop")}

          <button type="button" class="vq-header__toggle" aria-label="Open menu" aria-expanded="false" data-drawer-toggle>
            <span class="vq-burger" aria-hidden="true"><span></span><span></span><span></span></span>
          </button>
          </div>
        </div>

        <div class="vq-drawer">${drawer}
          ${loginButton(ctx, "vq-drawer__actions")}
        </div>
      </div>
    </header>`;
}

function footerLink(ctx, link) {
  if (link.action === "login") return `<a href="${LOGIN_URL}" class="vq-footer-link">${esc(link.label)}</a>`;
  if (link.path) return `<a href="${ctx.link(link.path)}" class="vq-footer-link">${esc(link.label)}</a>`;
  return "";
}

// The static site has no sitemap.xml, so only links with a page are shown.
const legalLinks = LEGAL_LINKS.filter((l) => l.path);

const copyright = `<p>© <span data-year>2026</span> VisioQ. All rights reserved.</p>`;

function fullFooter(ctx) {
  const columns = [
    ...FOOTER_COLUMNS,
  ].map((col) => `
            <div class="vq-footer__col">
              <p class="vq-footer__heading">${esc(col.heading)}</p>
              <div class="vq-footer__links">
                ${col.links.map((l) => footerLink(ctx, l)).filter(Boolean).join("\n                ")}${
                  col.heading === "Support"
                    ? `\n                <a href="${ctx.link("/portal/dashboard")}" class="vq-footer-link">Client Portal Preview</a>`
                    : ""}
              </div>
            </div>`).join("");

  return `
    <footer class="vq-footer vq-footer--full">
      <div class="vq-wrap">
        <div class="vq-footer__content">
          <div class="vq-footer__brand">
            <a href="${ctx.link("/")}" class="vq-logo" aria-label="VisioQ home">
              <img src="${ctx.img("brand/logo.png")}" alt="VisioQ" width="112" height="57">
            </a>
            <p class="vq-footer__about">
              Integrated security, audiovisual, ELV, and physical security solutions for organizations across Qatar.
            </p>
            <div class="vq-socials">
              ${SOCIALS.filter((s) => s.href).map((s) => `<a href="${s.href}" target="_blank" rel="noreferrer" class="vq-social" aria-label="${s.label}">
                <img src="${ctx.img(`icons/${s.key}.svg`)}" alt="" width="16" height="16">
              </a>`).join("\n              ")}
            </div>
          </div>

          <nav class="vq-footer__nav" aria-label="Footer">${columns}
          </nav>

          <div class="vq-footer__contact">
            <p class="vq-footer__heading">Contact</p>
            <p>${address()}</p>
            <a href="${CONTACT.phoneHref}" class="vq-footer-link">${CONTACT.phone}</a>
            <a href="mailto:${CONTACT.email}" class="vq-footer-link">${CONTACT.email}</a>
            <form class="vq-newsletter" data-mail-form data-subject="Website updates subscription" data-intro="Please send VisioQ updates to this address.">
              <label for="vq-newsletter-email" class="vq-sr-only">Email for updates</label>
              <input id="vq-newsletter-email" name="Email" type="email" required placeholder="Email for updates">
              <button type="submit" aria-label="Subscribe">
                <img src="${ctx.img("icons/newsletter-arrow.svg")}" alt="" width="16" height="16">
              </button>
            </form>
            <p class="vq-newsletter__status vq-newsletter__status--success" data-mail-status hidden></p>
          </div>
        </div>

        <div class="vq-footer__divider"></div>

        <div class="vq-footer__legal">
          ${copyright}
          <div class="vq-footer__legal-links">
            ${legalLinks.map((l) => footerLink(ctx, l)).join("\n            ")}
          </div>
        </div>
      </div>
    </footer>`;
}

function compactFooter(ctx) {
  const a = (route, label) => `<a href="${ctx.link(route)}" class="vq-footer-link">${label}</a>`;
  return `
    <footer class="vq-footer vq-footer--compact">
      <div class="vq-wrap">
        <div class="vq-footer__compact">
          <a href="${ctx.link("/")}" class="vq-logo" aria-label="VisioQ home">
            <img src="${ctx.img("brand/logo.png")}" alt="VisioQ" width="112" height="57">
          </a>
          <nav class="vq-footer__compact-links" aria-label="Footer">
            <p class="vq-dot-list">
              ${a("/about", "About Us")}
              ${a("/media/projects", "Projects")}
              ${a("/media/news", "News &amp; Events")}
              ${a("/contact", "Contact Us")}
            </p>
            <p class="vq-dot-list">
              ${a("/services/security", "Security")}
              ${a("/services/av", "Audio Visual")}
              ${a("/services/elv", "ELV")}
              ${a("/services/physical", "Physical Security")}
            </p>
          </nav>
          <div class="vq-footer__compact-contact">
            <p>${esc(ADDRESS_ONE_LINE)}</p>
            <p class="vq-dot-list">
              <a href="${CONTACT.phoneHref}">${CONTACT.phone}</a>
              <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>
            </p>
          </div>
        </div>

        <div class="vq-footer__divider"></div>

        <div class="vq-footer__compact-legal">
          ${copyright}
          <p class="vq-dot-list">
            ${legalLinks.map((l) => footerLink(ctx, l)).join("\n            ")}
          </p>
        </div>
      </div>
    </footer>`;
}

export function head(ctx, { title, description }, extraCss = []) {
  return `<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    ${themeScript}
    <title>${esc(title)} | VisioQ</title>
    <meta name="description" content="${esc(description)}">
    <meta name="author" content="${esc(CONTACT.company)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="VisioQ">
    <meta property="og:title" content="${esc(title)} | VisioQ">
    <meta property="og:description" content="${esc(description)}">
    <link rel="icon" type="image/png" href="${ctx.img("brand/favicon.png")}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&amp;display=swap">
    ${["css/base.css", ...extraCss].map((f) => `<link rel="stylesheet" href="${ctx.asset(f)}">`).join("\n    ")}`;
}

export function layout(ctx, page) {
  const whatsapp = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;
  return `<!DOCTYPE html>
<!-- Generated by site-src/build.mjs — edit the sources there, not this file. -->
<html lang="en">
  <head>
    ${head(ctx, page.seo, ["css/visioq.css", "css/static.css", "css/theme.css"])}
  </head>
  <body>
    <!-- visioq.css scopes its reset to #root -->
    <div id="root">${header(ctx)}

    <main>${page.html}
    </main>
${ctx.route === "/" ? fullFooter(ctx) : compactFooter(ctx)}

    <a href="${esc(whatsapp)}" target="_blank" rel="noreferrer" class="vq-whatsapp" aria-label="Chat with VisioQ on WhatsApp">
      <img src="${ctx.img("icons/whatsapp.svg")}" alt="" width="26" height="26">
    </a>
    </div>

    <script src="${ctx.asset("js/site.js")}" defer></script>
  </body>
</html>
`;
}
