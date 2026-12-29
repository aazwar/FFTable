# FFTable

A data table for [Alpine.js](https://alpinejs.dev) and [Tailwind CSS](https://tailwindcss.com) that renders from an **HTML template**, not from JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-green.svg)](https://aazwar.github.io/FFTable/demo/)

![FFTable — toolbar, sortable columns, sticky header, pager](docs/img/grid.png)

:arrow_right: **[Try the live demo](https://aazwar.github.io/FFTable/demo/)** — local-data mode, sortable, searchable, filterable, right in your browser.

Most grid libraries build their DOM in JavaScript, which makes the markup hard to read and harder to theme. FFTable ships a real HTML template: the rows, the toolbar, the pager — all plain markup with Alpine directives, styled with plain Tailwind utilities. The JavaScript only supplies state and behavior. If you can read HTML, you can restyle a FFTable.

:arrow_right: **[FFTable Pro](https://fftable.fuwafuwa.web.id/)** — generated CRUD forms, inline editing, mobile cards, master–detail and backend reference adapters, on top of this MIT-licensed core.

## Features

- **Template-first rendering** — the grid is HTML you can read and override; no `createElement` archaeology
- **Two data modes** — a local array (sorting, paging, search and filtering applied client-side) or any backend that speaks the [table protocol](spec/PROTOCOL.md)
- **Search & filter** — per-column operators (`LIKE`, `STARTS`/`ENDS`, comparisons, `BETWEEN`, `IN`, `IS NULL`), applied server-side through the protocol or client-side on local data
- **Sorting** — single or multi-column, with ¹²³ order markers and sticky header
- **Export** — CSV, JSON, Excel (HTML-table format, no dependency)
- **Selection** — single/multiple, optional checkboxes, export selected rows
- **Column control** — drag to resize, show/hide from a toolbar menu, layout persisted under a `table.stateKey`
- **Dialogs** — confirm, error and info popups on the native `<dialog>` element
- **URL state** — sort, search, filter and page survive a reload
- **Localizable** — English, Indonesian, Arabic, Japanese and German built in; one dictionary to add more
- **Typed** — hand-maintained `d.ts` covering the whole `FFTable({...})` settings surface, the popups and the i18n dictionary
- **Theming** — twelve `--ff-*` CSS variables; the default look is the official Tailwind CSS table example
- **CSP-safe** — the grid runs under a strict `script-src` without `'unsafe-eval'`; the suite is tested against both Alpine builds

![Filter panel and export dropdown](docs/img/filter.png)

## Quick start

```sh
npm install @aazwar/fftable
```

Or grab `fftable.css`, `fftable.min.js` and `vendor/alpine.min.js` from the [latest release](../../releases), then:

> The grid's reset is scoped to the grid itself — it never restyles your page. For Bootstrap or your
> own Tailwind build (tokens-only `fftable-base.css` + `@source` scanning), see [docs/theming.md](docs/theming.md).
> Want the grid's markup in your framework's classes? Put your own `<template>` inside the mount
> point — the engine stays, the markup is yours ([docs/theming.md](docs/theming.md), "Your own template").

```html
<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="fftable.css">
  <script src="fftable.min.js"></script>
  <script defer src="vendor/alpine.min.js"></script>
</head>
<body>
  <div x-data="users()">
    <div data-fftable></div>
  </div>
  <script>
    function users() {
      return FFTable({
        fields: [
          { name: "name",   title: "Name",   searchable: "like", filter: "LIKE" },
          { name: "email",  title: "Email" },
          { name: "amount", title: "Amount", filter: { op: "BETWEEN" } },
        ],
        locale: "en",
        table: { url: "/api/users", pageSize: 10, exportable: true },
      });
    }
  </script>
</body>
</html>
```

Point `table.url` at a backend that answers the [table protocol](spec/PROTOCOL.md) (reference adapters for PHP/PDO, .NET/Dapper and .NET/EF Core are part of FFTable Pro, see [License](#license)), or replace it with `table.data` — a plain JavaScript array — for a fully client-side grid.

### Bundlers (ESM) — no script-tag entry

For React/Vue/HTMX-free bundler apps: import the ESM entry and `mount` grids
programmatically. Alpine resolves as a peer dependency through your bundler,
so an Alpine app and these grids share one runtime; no `window.FFTable` or
`x-data` function is needed. For grids inside HTMX-swapped fragments or
Livewire components — and for the CSP requirement — see
[integrations.md](docs/integrations.md) ([runnable HTMX demo](demo/examples/htmx.html)).

```js
import { mount, unmount } from "@aazwar/fftable";

const grid = mount(document.querySelector("#users"), {
  fields: [/* same shape */],
  table: { url: "/api/users", pageSize: 10 },
});
// ... on unmount:
unmount(document.querySelector("#users"));
```

See [demo/examples/esm-mount.html](demo/examples/esm-mount.html) for a
runnable page (import-map based, no bundler needed to try it).

## CSP compliance

A [Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy)
is a browser-enforced header that limits what a page may load and execute.
Strict setups (enterprise intranets, fintech, healthcare) ship a `script-src`
without `'unsafe-eval'` — which blocks standard Alpine, because it evaluates
markup expressions through `new Function`. FFTable stays compliant there:

**one HTML template, two Alpine builds.** Load `vendor/alpine-csp.min.js`
instead of `alpine.min.js` and register the grid through `Alpine.data` inside
`alpine:init`:

```html
<script src="fftable.min.js"></script>
<script defer src="vendor/alpine-csp.min.js"></script>
<script>
  document.addEventListener("alpine:init", () => {
    Alpine.data("users", () => FFTable({ /* same settings */ }));
  });
</script>
<div x-data="users()"><div data-fftable></div></div>
```

Bundler apps inject the CSP build through `setAlpine()` and start it. The test
suite runs against both builds (`npm run test:csp`), so a CSP-unsafe
expression cannot land in the template. Details, page-author rules (your own
Alpine expressions must be parser-friendly too) and a runnable proof page are
in [docs/integrations.md](docs/integrations.md#csp-content-security-policy--no-unsafe-eval)
— try it with `node demo/serve.mjs` → [demo/csp.html](demo/csp.html).

## A closer look

| Export menu | Confirm dialog |
|---|---|
| ![Export dropdown](docs/img/export.png) | ![Confirm dialog](docs/img/dialog.png) |
| ![Narrow viewport scrolls horizontally](docs/img/mobile.png) | ![Themed with six CSS variable overrides](docs/img/theming.png) |

## Documentation

| Document | Contents |
|---|---|
| [Feature reference](docs/features.md) | every feature with its knob and a runnable example |
| [Settings reference](docs/settings.md) | every `FFTable({...})` option and field property |
| [Theming](docs/theming.md) | the `--ff-*` tokens, retheming, building with your own Tailwind |
| [Localization](docs/i18n.md) | the string dictionary, adding a language, overriding captions |
| [Server protocol v1](spec/PROTOCOL.md) | the request/response contract for backends |

## Browser support

Evergreen browsers with the `<dialog>` element: Chrome/Edge 37+, Firefox 98+, Safari 15.4+.

## License

Core is [MIT](LICENSE). [FFTable Pro](https://fftable.fuwafuwa.web.id/) — modal CRUD forms with validation, master–detail, mobile card layout, and the backend reference adapters — is commercial; it ships as a separate package.
