### visioq_new

VisioQ static custom app

### The static website

The VisioQ website lives in this app as plain HTML, CSS and JavaScript — no
framework and no server-side code.

| Where | What |
| --- | --- |
| `visioq_new/public/site/` | The finished site: 31 `.html` pages, `css/`, `js/`, `img/`, `files/` |
| `site-src/` | The source the pages are generated from |

**View it:** with the bench running, open `/visioq-new` on a site that has this
app installed (it redirects to `/assets/visioq_new/site/index.html`). Every link
is relative, so you can also open `visioq_new/public/site/index.html` straight
from disk, or copy that folder to any web host.

**Change it:** edit the text in `site-src/data/*.mjs` or the page layouts in
`site-src/pages.mjs` / `site-src/layout.mjs`, then rebuild:

```bash
cd apps/visioq_new
node site-src/build.mjs
```

Do not edit the `.html` files by hand — the next build overwrites them. Styles
(`css/`) and behaviour (`js/site.js`) are not generated; edit those directly.

**Pages:** Home, About, Contact, News & Events, Projects, Privacy Policy, 24
service pages, and `portal/dashboard.html` — a preview of the client portal
dashboard with sample data.

**Theme:** the site is black-theme only; every page switches it on in its
`<head>` and there is no theme button. The colours are at the top of
`css/theme.css` (website) and `css/portal.css` (portal preview).

**Immersive layer:** `js/immersive.js` + `css/immersive.css` add smooth
scrolling (Lenis), scroll reveals and counters (GSAP ScrollTrigger), a custom
cursor, magnetic buttons, page fades, a loader on the home page and a
real-time 3D "Q" (Three.js) built from the logo shape. The Q appears in the
hero of every page: on the home page it stays on screen and opens into pieces
as you scroll; on the other pages it sits beside the hero headline and scrolls
away with it. The libraries are local
files in `js/vendor/`, so nothing loads from a CDN. It is an enhancement: with
no JavaScript or no WebGL the pages work as before, and visitors who ask for
reduced motion get one still frame and no animation. The 3D part needs the site
served over http (as the bench does); opened straight from disk, browsers block
it and the hero falls back to the pictures.

*Replacing the 3D model:* the Q is drawn in code by `buildQ()` at the bottom of
`js/immersive.js`. Change the numbers there (ring radii, number of blocks,
materials), or swap the function for one that returns `{ group, parts, setOpen }`:
`group` is the object shown, `parts` the pieces that fly apart on scroll, and
`setOpen(true/false)` switches between the smooth ring and its cut-up pieces.
The proportions are measured from the logo (`img/brand/q-symbol.png`).
The Q stays VisioQ lime on every slide; its gradient is `Q_GRADIENT` near the
middle of the file.

**Hero motion:** each home-page slide's image drifts and zooms slowly (the
"Living stills" rules in `css/theme.css`). Optionally, a slide plays a
background video instead when its file
is in `visioq_new/public/site/video/`: `hero-security.mp4`, `hero-av.mp4`,
`hero-elv.mp4`, `hero-physical.mp4` (names are set in `SLIDES` in
`site-src/pages.mjs`). Add or remove a file and rebuild; a slide without a
video shows its image. Use muted MP4 (H.264), 1080p, ideally under 10 MB.

**Things a static site cannot do:** the enquiry forms open the visitor's email
app with the message filled in rather than saving to the server, and the Login
button links to the site's normal `/login` page.

**Design sources:** colours, typeface (Space Grotesk) and logo follow the VisioQ
Brand Guidelines (August 2026); the portal preview follows the "Dashboard"
design.

### Installation

You can install this app using the [bench](https://github.com/frappe/bench) CLI:

```bash
cd $PATH_TO_YOUR_BENCH
bench get-app $URL_OF_THIS_REPO --branch version-16
bench install-app visioq_new
```

### Contributing

This app uses `pre-commit` for code formatting and linting. Please [install pre-commit](https://pre-commit.com/#installation) and enable it for this repository:

```bash
cd apps/visioq_new
pre-commit install
```

Pre-commit is configured to use the following tools for checking and formatting your code:

- ruff
- eslint
- prettier
- pyupgrade

### License

mit
