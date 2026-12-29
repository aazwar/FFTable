# Use with HTMX and Livewire

FFTable is an Alpine component, so any stack that already runs Alpine can host
its grids — the integration is two calls: `setAlpine(window.Alpine)` (use the
host's runtime, never a second one) and `mount(el, settings)`. Everything below
was verified against real pages: HTMX 2.0.4 on a static file server, and
Livewire v4.4 (Laravel 12) with its own bundled Alpine 3.17.6 — the same version
FFTable pins as its peer.

The browser path (`dist/fftable.min.js`, `window.FFTable`) never loads or
touches Alpine itself; whichever script tag provides Alpine on the page is the
one your grids run on. The bundler path (`dist/fftable.js`) imports
`"alpinejs"` as a peer: resolve it through your import map, or call
`setAlpine(window.Alpine)` to hand it the host's instance.

## HTMX

A grid that arrives inside a swapped fragment must be mounted after the swap —
a `[data-fftable]` placeholder in static page HTML only gets its template
injected at page load (`browser.js`), never later. Wire the swap, and unmount
the previous grid when a swap replaces it:

```html
<script src="htmx.min.js"></script>
<script defer src="alpine.min.js"></script> <!-- your Alpine -->
<script type="importmap">
  { "imports": { "alpinejs": "…alpine module…", "@aazwar/fftable": "/dist/fftable.js" } }
</script>
<script type="module">
  import { mount, unmount, setAlpine } from "@aazwar/fftable";
  setAlpine(window.Alpine);

  let mountedEl = null; // fragments leave the DOM unannounced
  document.body.addEventListener("htmx:afterSwap", (e) => {
    const el = e.detail.target.matches("[data-fftable-mount]")
      ? e.detail.target
      : e.detail.target.querySelector("[data-fftable-mount]");
    if (!el || el === mountedEl) return;
    if (mountedEl && !mountedEl.isConnected) unmount(mountedEl);
    mount(el, settings(el));
    mountedEl = el;
  });
</script>
```

The fragment itself is plain markup — no Alpine attributes needed:

```html
<div id="orders" data-fftable-mount></div>
```

A runnable demo lives at `demo/examples/htmx.html` (the fragment it swaps is a
static file; any static file server runs the demo).

State lives with the grid: when HTMX replaces the fragment, the grid's state
(re-filters, selection, page) goes with the removed DOM — mount a fresh grid for
the fresh fragment. That matches HTMX's server-owns-state model.

## Livewire

Livewire ships its own Alpine; use it. Inside a component's Blade view, render
an empty placeholder with a stable `wire:key` and `wire:ignore`:

```blade
<div id="orders" data-fftable-mount wire:key="fftable-grid" wire:ignore></div>
```

```html
@livewireScripts
<script type="importmap">
  { "imports": { "alpinejs": "/vendor/fftable/alpine.esm.js", "@aazwar/fftable": "/vendor/fftable/fftable.js" } }
</script>
<script type="module">
  import { mount, setAlpine } from "@aazwar/fftable";
  setAlpine(window.Alpine);
  mount(document.querySelector("[data-fftable-mount]"), { /* … */ });
</script>
```

Both attributes are load-bearing, measured against v4's boot and every
`wire:click` round-trip:

- **`wire:key`** — `mount()` moves the placeholder's `id` to the grid's scroll
  container, so the placeholder no longer matches its server-rendered self by
  `id`; without a key, the boot morph replaces the node and takes the grid with
  it. The key gives the morph a stable identity.
- **`wire:ignore`** — keeps every later round-trip from touching the grid's DOM.
  A mounted grid survived two `wire:click` round-trips with its selection
  intact; without `wire:ignore`, the first round-trip wiped it.

Mounting early is safe: a Livewire component subtree is server-rendered and
stamped by Alpine's boot walk before it carries `x-data`, and Alpine skips such
stamped nodes forever. `mount()` detects that state and binds the placeholder
explicitly. The grid keeps its own data flow (its own fetches or local `data`),
so Livewire round-trips leave it alone instead of re-rendering it.

## CSP (Content-Security-Policy) — no `unsafe-eval`

Standard Alpine evaluates the expressions in HTML attributes through `Function`
declarations, which violates a `script-src` without `'unsafe-eval'`. FFTable
ships a CSP-safe variant: **one template, two builds** — every template
expression is written in the form the [`@alpinejs/csp`](https://www.npmjs.com/package/@alpinejs/csp)
parser accepts (method calls on the component, no inline JS, no `x-html` — the
raw-HTML renderings use FFTable's `x-ff-html` directive), and the test suite
runs against both builds.

**Script-tag path** — load the CSP build instead of standard Alpine and
register the grid through `Alpine.data` inside `alpine:init` (the CSP build
prohibits resolving `window` globals from expressions, so a plain
`function demo()` on the page is not reachable — a registered name is):

```html
<script src="../dist/fftable.min.js"></script>
<script defer src="../dist/vendor/alpine-csp.min.js"></script>
<script>
  document.addEventListener("alpine:init", () => {
    Alpine.data("demo", () => FFTable({ /* settings */ }));
  });
</script>
<div x-data="demo()"><div data-fftable></div></div>
```

`dist/vendor/alpine-csp.min.js` is produced by `npm run build` (and shipped in
the package). A runnable page under a real `script-src 'self' 'unsafe-inline'`
header — no `'unsafe-eval'` — is [demo/csp.html](demo/csp.html); serve it with
`node demo/serve.mjs` and open http://localhost:8899/demo/csp.html.

**Bundler (ESM) path** — inject the CSP build through the Alpine injection
point; an injected instance owns its lifecycle, so start it like a host would:

```js
import { mount, setAlpine } from "@aazwar/fftable";
import { Alpine } from "@alpinejs/csp";

setAlpine(Alpine);
Alpine.start();
const grid = mount(document.querySelector("#users"), { /* settings */ });
```

Notes for page authors under the CSP build: expressions resolve the component
and registered data only — `window` helpers (`valuing`, `popupDialog`, …) are
not reachable from markup, so a page's own buttons must call methods of its
own `x-data` component (put them there via `Alpine.data`, or extend the grid
component); callbacks passed in settings (`table.actions.*`, formatters,
`rowClass`) keep working — they are called from bundled JS, not evaluated from
markup.

The same parser rules apply to **the page's own Alpine expressions**: a custom
modal or handler using `?.`, `??`, arrows or template literals throws under
the CSP build — write those in member/method form too. Shared window helpers
(`valuing`, `functioning`, `alpining`) must be mirrored as identity wrappers
(`window.valuing = (...args) => valuing(...args)`): the CSP evaluator rejects
any resolved value that is identical to a `window` property, and the grid's
component carries those same references — binding the raw function would make
every grid cell expression throw.

Fields with `raw: true` render through the `x-ff-html` directive on both
builds, unchanged. Two limits live in the page's CSP header, not in FFTable:
`require-trusted-types-for 'script'` blocks every `innerHTML` assignment
(Alpine's own `x-html` too) unless the page installs a trusted-type policy,
and inline handlers (`<button onclick=…>`) inside raw formatter HTML are
blocked by a `script-src` without `'unsafe-inline'` — move that logic into
table actions, which are called from bundled JS.
