# Changelog

All notable changes to `@aazwar/fftable` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow the
git tag and the package version, which are always kept equal.

## [1.3.1] — 2027-01-01

### Fixed
- **WCAG 2.2 AA contrast gaps in the default theme** (audit of 2026-12-31, 13 demo pages):
  filter-count badge on white over `--color-ff-ring` (blue-500, 3.68:1) now uses
  `--color-ff-accent` (blue-600, 5.17:1); `--color-ff-muted` raised neutral-500 → neutral-600
  (mute pill + dismiss text on neutral-100: 4.35 → 7.17:1); `--color-ff-border` raised
  neutral-200 → neutral-500 (inputs on white: 1.26 → 4.74:1, SC 1.4.11 non-text 3:1).
  Theme via the same tokens as before — values only.

## [1.3.0] — 2026-12-29

### Added
- `dist/fftable-base.css` — tokens, popup/print rules and `[x-cloak]` without utilities or reset,
  for pages that generate the grid's utilities with their own Tailwind build (`@source` scanning
  `dist/fftable.js`); exported as `./dist/fftable-base.css`. Proven by `demo/tailwind-merge.html`.
- **Custom templates** — put an inline `<template>` inside the `[data-fftable]` mount point and
  FFTable renders it instead of the shipped markup, in both entries (script tag and
  `mount(el, settings)`): the engine stays, the markup and its classes are yours. Load
  `fftable-base.css` instead of `fftable.css` for a fully custom grid. Proven by
  `demo/examples/custom-template.html` (Bootstrap 5 skin) and `demo/examples/plain-template.html`
  (no framework, engine dialogs included) — see theming.md "Your own template".

### Changed
- **The compiled stylesheet no longer resets the host page.** Preflight is scoped to the grid
  (`:where(.ff-scope)`, carried by the grid root and body-level dialogs) and utilities are unlayered,
  so the grid stays styled next to unlayered host resets (Bootstrap's reboot stripped the grid's cell
  padding/borders before). If you relied on the shipped sheet resetting your whole page, bring your
  own reset — that was never the grid's job. (`demo/plain.html`, `demo/bootstrap.html`, gate
  [test/css-scope.test.js](test/css-scope.test.js).)

## [1.2.0] — 2026-12-29

### Added
- **CSP-safe variant — the grid runs under a `script-src` without
  `'unsafe-eval'`.** One template, two builds: every template expression now
  uses the method-call form the [`@alpinejs/csp`](https://www.npmjs.com/package/@alpinejs/csp)
  parser accepts, raw-HTML renderings (toolbar/sort icons, formatter/raw
  cells) use the new `x-ff-html` directive (Alpine's CSP build hard-disables
  `x-html`), and the export/columns dropdown state rides the component. The
  test suite runs against both builds (`npm run test:csp`, also part of the
  publish pipeline), and a static gate keeps every template expression
  CSP-parseable ([test/csp.test.js](test/csp.test.js)). Script-tag pages load
  `dist/vendor/alpine-csp.min.js` and register the grid via `Alpine.data`
  inside `alpine:init`; bundler apps `setAlpine()` the CSP build and start it.
  Proven end to end in a real browser under a strict CSP header:
  [demo/csp.html](demo/csp.html) via `node demo/serve.mjs`.
  ([docs](docs/integrations.md#csp-content-security-policy--no-unsafe-eval))

### Changed
- Template expressions were consolidated into ~40 small component methods
  (the CSP build's parser rejects optional chaining, `??`, arrows, template
  literals, regex literals, multi-statement handlers and global references).
  Behavior is unchanged on the standard build and the public API is untouched,
  hence the minor bump. The HTML template is an internal build detail — there
  is no supported template-override hook — but a fork or mirror of `table.html`
  must adopt the same method-call form or it will not run on the CSP build.

### Fixed
- Printing kept the record-count bar ("Menampilkan x–y dari z") and the pager
  group on the sheet — `print:hidden` now covers both containers (the page
  list already hid itself), so a printed grid is the table alone, on both
  builds.

## [1.1.1] — 2026-12-29

### Fixed
- **The imperative handle was dead on every path.** Writes to the component
  `mount()` returns (the documented `grid.params.search = …; grid.doSearch()`,
  the React island's ref) hit the raw factory product — template effects read
  the component through the bound scope proxy, so those writes never triggered
  a re-render: the state moved, the rows on screen never did. `mount()` now
  returns a forwarding handle that rides the live scope proxy.
- A remount double-processed the injected subtree: Alpine's `flushObserver()`
  queues its own `onMutate` replay ahead of `mount()`'s follow-up `initTree`
  microtask, and depending on the environment's timing the tree was bound
  twice — in Chromium the second pass re-defined the magics on the same
  component (`Cannot redefine property: $nextTick`) and corrupted the
  deferred-directive queue; a live pager ended up over a dead tbody. Any
  post-remount data change (the React island's keyed remount on new settings)
  froze the rows on screen. `initTree` now binds only when the replay left no
  scope on the element.
- Both surfaced through the new React island (`@aazwar/fftable/react`) and its
  visual demo; covered by three new tests on the mount path.

## [1.1.0] — 2026-12-29

### Added
- **`@aazwar/fftable/react`** — the official React component:
  `<FFTable settings={…} ref={grid}/>` renders one placeholder div and `mount()`
  owns its subtree — React never renders the table body. Props are the whole
  settings object (its callbacks are the events); serializable changes remount
  the grid (`mount()` tears the previous one down — the tested master-change
  flow); the ref receives the live component for imperative calls; an `extend`
  prop rides into `mount()` (the hook `extendFFTable()` takes — Pro on the
  island). `react` is an optional peer dependency.
- `mount(el, settings, { extend })` — patch the component before Alpine
  registers it. Wrappers must wrap `init()` (Pro's `extendFFTable` generates
  the form modal and mobile cards in exactly that wrap); patching the returned
  component came too late whenever `mount()` started Alpine itself, so Pro
  grids on bundler pages fell back to the script-tag pair. Until now —
  `mount(el, settings, { extend: extendFFTable })`.

## [1.0.1] — 2026-12-29

### Fixed
- `setAlpine()` now rebinds the mount path together with the component
  runtime. Handing a host's Alpine instance to a grid used to register the
  component on the bundled peer copy while the page initialized the grid on
  the host's runtime — an empty scope and a dead grid. `mount()` also binds a
  placeholder whose node the host's boot walk stamped before it carried
  `x-data` (Alpine skips stamped nodes forever), which is what a Livewire
  component subtree looks like at boot.

### Added
- `docs/integrations.md` — verified HTMX and Livewire recipes (`wire:key` +
  `wire:ignore` are load-bearing) and the CSP requirement spelled out.
- `demo/examples/htmx.html` with a static fragment and a vendored HTMX
  2.0.4 (`demo/vendor/`) — a runnable HTMX demo on any static file server.

## [1.0.0] — 2026-12-28

The first stable release. `0.8.0` was the last version on npm before the
release candidates; everything below is relative to it.

### Added

- **The bundler path.** `mount(el, settings)` and `unmount(el)` build a grid
  with no script tag and no `window` globals; `setAlpine()` injects the Alpine
  instance. The templates are framework-neutral and resolve every helper on the
  component scope.
- **German locale** (`de`), and an RTL demo next to the Arabic one.
- Pager arrows carry localized screen-reader labels (`table.previous`,
  `table.next`) in every bundled locale.
- **Print prints the grid.** The toolbar's Print button marks its own grid, so
  the sheet carries the table alone and not the page around it (a direct
  `window.print()` still prints the page).
- A field with `options` labels its facet entries with the option's label (the
  raw value when it has none), sorted by label.
- Column headers follow their column's alignment: a numeric field or a string
  `field.class` aligns the header too.
- This changelog.

### Changed

- **Protocol 2.1** ([spec/PROTOCOL.md](spec/PROTOCOL.md)): the `EQ` alias,
  trimming, the null and collation rules, and typed columns refusing what they
  cannot take. The client-side pipeline answers exactly like the reference
  adapters.
- **Wire requests are trimmed.** `search`, `value` and `value2` reach the adapter
  trimmed, as the spec always promised; a whitespace-only value is an inactive
  entry.
- `searchable: true` sends the operator `LIKE` (it used to send `true`); a
  `filter` given as a string is the operator (`filter: "BETWEEN"`).
- An `IN` list with nothing in it matches nothing, locally as on the adapter.
- A whole header sorts, not only the title; the resize grip keeps its gesture.
- A facet's **(blank)** box selects null and empty values; the panel's **Clear**
  re-applies the filter.
- A saved layout is the source of truth for column visibility: a field shipped
  with `visible: false` that the person toggles on stays on across reloads (it
  used to revert on the next load).
- Dialog popups carry `ff-popup*` component classes instead of scanned Tailwind
  utilities, so they look the same in every browser and host whatever the build.
- `pageSize` must be a positive integer; anything else falls back to 30 with a
  console warning (below 1 the grid used to hang).
- `form.onFirstLoad` runs exactly once: after the first fetch, or right at init
  with `table.deferLoading`.
- A progressive list is only ever appended to by `loadMore`; every other load
  (a commit's refresh, a master change, a discard) starts over from the first
  page, and the quick filter works on it.
- **Types** (`dist/fftable.d.ts`) now match the runtime: `ToolbarButton.show`
  is a function and `action` receives `(data, component)`; `table.footerData`
  is a list of cell lists; `cellClass` receives the column name; staged ops live
  on `state.pendingOps`; `meta.error`; the filter entry's `value2`, `facet` and
  `blank`; the hooks' return values; `mount`/`unmount` were untyped.
- **Docs**: what `captions` really covers (the form's words — the grid's chrome
  reads the `table.*` strings), the full `table.*` key list, and `uploadUrl` /
  `locale` named as the top-level settings they are.
- **Protocol §4.1** says what the client has always read: field errors ride in
  `data`, never in a top-level `errors` key.

### Fixed

- Selection: a row checkbox never selected in `multiple` mode.
- Forms: an empty date became "Invalid Date" (or the moment the form opened) and
  was posted on save; an edit or delete whose row was no longer selected wrote
  to `rows[undefined]` or removed row 0; an `onSubmitted` hook returning nothing
  wiped the form's data; a `table.sortable` lock was overwritten at init.
- Lifecycle: a page entering the back/forward cache was torn down (Back brought
  back a grid without selection or listeners); a response landing after
  `cleanup()` repainted, persisted and rewrote the URL of whatever page was
  current; the URL bookmark nulled `history.state`; `mount()` let Alpine
  initialize a placeholder twice when it was inserted and mounted in one tick
  (`onMounted`, `useLayoutEffect`).
- Wire pipeline: a saved add, edit or delete was undone by the next quick-filter
  keystroke; later pages and lazy tree children duplicated a staged add; tree
  children landed on another page; a master change kept the previous master's
  page; a staged add discarded an in-flight response and left the grid loading.
- Trees: rows in a parent cycle trapped the cursor in an endless loop.
- The group row's member-count badge is an inline pill next to the group name;
  it used to float over the sticky header and clip at the cell's edge.
- Input edges: `pos` in a hand-edited URL, uploader columns with an empty value,
  a response outside the envelope, a group whose only "numbers" are null, blanks
  or booleans, `toSorted` on Safari 15.
- Template: the filter panel's select inputs called an undefined `ffOptions`;
  the delete-confirm dialogs rendered the row's own words as markup; a toolbar
  button without `show()` was hidden; `table.noDataDescription` was never read;
  the CSV export let a leading `-`, tab or CR start a formula.

### Removed

Undocumented members nothing read: `initUploader` (the live uploader is
`uploadFile`), `secureRandom`, `isWatched`, `goLastPage`, `getFieldError`,
`hasErrors` and the `downloadUrl` property.
