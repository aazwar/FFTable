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

## CSP (Content-Security-Policy)

Standard Alpine evaluates the expressions in HTML attributes through `Function`
declarations, which violates a `script-src` without `'unsafe-eval'`. If your
application enforces a strict CSP, hosting FFTable — or any Alpine UI — today
requires allowing `'unsafe-eval'` for the page's scripts; weigh that against
your security posture before adopting Alpine anywhere in the stack. Alpine's
`@alpinejs/csp` build exists, but FFTable's template does not run on it (it
prohibits `x-html` outright and rejects a large share of the template's
expressions), and no CSP-safe variant is planned without a concrete demand.
