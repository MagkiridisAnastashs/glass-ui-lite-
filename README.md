# Glass UI Lite

Frosted glass panels, soft aurora light and a handful of well-made controls. One CSS file, one small script, no dependencies. MIT licensed.

![Glass UI Lite preview](docs/preview.jpg)

- Dark and light themes with a remembered switch and no flash on load
- Glass surfaces with a pointer spotlight
- Buttons, inputs, checkboxes, switches, badges, tabs and an accordion
- Keyboard friendly, screen-reader friendly, respects `prefers-reduced-motion`
- Tiny: 9 KB of CSS and 3 KB of JavaScript, both gzipped
- Plain HTML and Tailwind CSS v4. No framework needed

## Quick start

No build step is needed.

1. Download this repository (green **Code** button, then **Download ZIP**) or clone it.
2. Double-click `index.html`.

To use Glass UI Lite in your own page, copy `assets/css/glass.min.css`, `assets/js/glass-lite.js` and the `assets/fonts` folder into your project, then use this page skeleton:

```html
<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <title>My page</title>

  <!-- Sets the theme before first paint, so the page never flashes the wrong colors -->
  <script>
    (function () {
      var root = document.documentElement;
      root.classList.remove('no-js');
      try {
        var saved = localStorage.getItem('glass-theme');
        var light = window.matchMedia('(prefers-color-scheme: light)').matches;
        root.setAttribute('data-theme', saved || (light ? 'light' : 'dark'));
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="assets/css/glass.min.css">
</head>
<body>
  <div class="glass-aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>

  <main class="glass-container">
    <section class="glass glass-card glass-spotlight" data-glass-reveal>
      <h1>Hello, glass</h1>
      <button class="glass-btn glass-btn--primary" type="button">Get started</button>
    </section>
  </main>

  <script src="assets/js/glass-lite.js"></script>
</body>
</html>
```

## What is included

| Component | Markup |
| --- | --- |
| Glass surface | `glass glass-card`, add `glass-spotlight` for the pointer light |
| Buttons | `glass-btn` with `--primary`, `--accent`, `--ghost`, `--danger`, `--sm`, `--lg`, `--icon` |
| Inputs | `glass-field`, `glass-label`, `glass-input`, `glass-textarea`, `glass-hint`, `glass-error` |
| Checkbox, radio, switch | `glass-choice` wrapping `glass-check`, `glass-radio` or `glass-switch` |
| Badges | `glass-badge` with `--accent`, `--violet`, `--success`, `--warning`, `--danger` |
| Tabs | `glass-tabs` with `data-glass-tabs`, `glass-tab`, `glass-tabpanel` |
| Accordion | `glass-accordion` with `data-glass-accordion`, `glass-accordion-item`, `-trigger`, `-panel` |
| Background | `glass-aurora` |

`index.html` shows every component in both themes with the exact markup to copy.

### JavaScript

```js
Glass.theme.get();      // "dark" or "light"
Glass.theme.set('light');
Glass.theme.toggle();
Glass.init(container);  // wire up markup you inserted later
```

Add `data-glass-theme-toggle` to any button to turn it into the theme switch. Add `data-glass-reveal` to fade an element in on scroll, and `data-glass-stagger="80"` on its parent to cascade the children.

## Change the look

Everything visual comes from design tokens in `src/css/tokens.css`: colors, glass fill and blur, radii, easing and fonts. There is one block for the dark theme and one for the light theme.

```css
[data-theme="dark"] {
  --accent: #5ce6dc;        /* primary accent */
  --ground: #0b0e2b;        /* page background */
  --glass-blur: 22px;       /* how frosted the panels are */
}
```

## Rebuild the CSS

Only needed if you edit files in `src/` or use your own Tailwind classes. Requires Node.js 20 or newer.

```bash
npm install
npm run build      # writes assets/css/glass.css and assets/css/glass.min.css
npm run watch      # rebuilds while you work
```

## Browser support

Tested in Chromium (Chrome and Edge). The kit relies on current web standards (`backdrop-filter`, `@property`, `color-mix()`, `:has()` and the native `<dialog>` element) that current Safari and Firefox also support, but those two browsers have not been tested yet: check your pages in them before you ship. Where `backdrop-filter` is unavailable, panels fall back to a solid tinted fill, so text stays readable.

## Want more?

Glass UI Lite is the free sample of the Glass UI kits. The class names and data attributes are the same, so markup you write here keeps working in the full kits:

| | Lite (free) | Glass Motion UI Kit | Glass Dashboard Kit |
| --- | --- | --- | --- |
| Surfaces, buttons, inputs, choices, badges, tabs, accordion | yes | yes | yes |
| Navbar, modals, drawers, dropdowns, toasts, tooltips | | yes | yes |
| Tables (sort, filter, paginate), progress, rings, avatars, alerts | | yes | yes |
| Tilt, magnetic buttons, parallax, count-up numbers, marquee, glow border | | yes | yes |
| Landing, pricing and sign-in pages | | yes | |
| Charts (line, area, bar, horizontal bar, sparkline, segments) | | | yes |
| Overview, analytics, customers and settings pages | | | yes |

Get the full kits on Ko-fi: https://ko-fi.com/magkiridisanastashs

## License

The code is MIT licensed (see `LICENSE`). The fonts, Bricolage Grotesque and Instrument Sans, are licensed under the SIL Open Font License 1.1 (see `assets/fonts`).
