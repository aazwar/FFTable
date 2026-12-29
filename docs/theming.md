# Theming

FFTable's default look is the [official Tailwind CSS table example](https://tailwindcss.com), expressed as twelve design tokens. Every color in the grid — header, rows, borders, accent, danger — reads one of them, so a retheme is a variable override, not a fork of the markup.

## The tokens

Defined in [`src/css/preset.css`](../src/css/preset.css):

| Token | Default | Used for |
|---|---|---|
| `--color-ff-header` | `neutral-50` | header row background |
| `--color-ff-header-text` | `neutral-500` | header text |
| `--color-ff-border` | `neutral-200` | cell borders, input borders |
| `--color-ff-row` | `neutral-700` | cell text |
| `--color-ff-row-hover` | `neutral-100` | row hover |
| `--color-ff-subtle` | `neutral-100` | subtle fills (info surfaces) |
| `--color-ff-input` | `white` | input backgrounds |
| `--color-ff-ring` | `blue-500` | focus rings |
| `--color-ff-muted` | `neutral-500` | footer, secondary text |
| `--color-ff-accent` | `blue-600` | primary buttons, active pager page |
| `--color-ff-accent-soft` | `blue-50` | active page background, hover accents |
| `--color-ff-danger` | `red-500` | destructive indicators |

## Retheming

Override the variables in your own CSS and the whole grid follows — buttons, header, pager, filter panel, dialogs:

```css
@theme {
  --color-ff-accent: var(--color-emerald-600);
  --color-ff-accent-soft: var(--color-emerald-50);
  --color-ff-ring: var(--color-emerald-500);
  --color-ff-header: var(--color-emerald-50);
  --color-ff-header-text: var(--color-emerald-700);
  --color-ff-border: var(--color-emerald-200);
}
```

![The same grid rethemed to emerald with six overrides](../docs/img/theming.png)

That is the entire recipe behind the screenshot — see [`demo/retheme.css`](../demo/retheme.css) and open `demo/tailwind.html` in the demo server to see it live.

## Two ways to consume the styles

**Without Tailwind** — load the compiled stylesheet from the release, nothing to build:

```html
<link rel="stylesheet" href="fftable.css">
```

It contains exactly the utilities the template uses plus the token values. Its reset is scoped to the
grid itself (`:where(.ff-scope)`) and the utilities are unlayered, so the page around the grid keeps
its browser defaults — and the grid stays styled even next to host resets like Bootstrap's reboot,
which would otherwise beat layered rules regardless of specificity.

**With your own Tailwind** — skip `fftable.css` and let your build scan FFTable's sources, so the grid compiles into *your* stylesheet with *your* theme:

```css
/* your stylesheet */
@import "tailwindcss";
@source "../node_modules/@aazwar/fftable/src/templates/table.html";
@source "../node_modules/@aazwar/fftable/src/js/*.js";
@import "../node_modules/@aazwar/fftable/src/css/preset.css";
```

This is what the demo's `tailwind.html` proves — same markup, compiled by the consumer, zero `!important` fights with a shipped theme.

## Other CSS frameworks (Bootstrap, Bulma, plain pages)

The compiled stylesheet no longer resets your page. For a closer look, override the tokens (below) or
target the template's semantic hooks (`th[data-col]`, `[name="form_*"]`, `#modal-body`, `.ff-badge`,
`.ff-popup-*`) with your framework's palette:

```css
/* Bootstrap-flavoured grid */
:root {
    --color-ff-accent: #0d6efd;      /* Bootstrap primary */
    --color-ff-accent-soft: #cfe2ff;
    --color-ff-ring: #0d6efd;
    --color-ff-border: #dee2e6;
    --color-ff-danger: #dc3545;
}
```

Do not rewrite class attributes after mount (Alpine re-renders will drop them) and do not re-create
Tailwind utilities by hand — the compiled sheet already carries exactly what the template uses.

## Tailwind parent (merged CSS)

If your page already runs its own Tailwind build, generate the grid's utilities in *your* stylesheet
and skip `fftable.css` entirely — the grid then follows your theme, your dark mode and your palette:

```css
/* your stylesheet — npm consumers scan the shipped bundle, not the sources */
@import "tailwindcss";
@source "../node_modules/@aazwar/fftable/dist/fftable.js";
@import "../node_modules/@aazwar/fftable/src/css/preset.css";
```

`dist/fftable-base.css` is the script-tag variant of the same idea: tokens, the popup/print rules and
`[x-cloak]` without any utilities or reset, for pages whose own Tailwind build produces the utilities
(see `demo/tailwind-merge.html`). Either way the grid's markup classes are identical in the standard
and CSP-safe builds, so one recipe covers both.

## Dark mode

The defaults are light-only, on purpose: a half-dark table reads worse than a light one. If your app has dark mode, override the tokens inside your own dark selector:

```css
.dark {
  --color-ff-header: var(--color-neutral-800);
  --color-ff-row: var(--color-neutral-200);
  /* … */
}
```

Tailwind v4's `dark:` variant defaults to `prefers-color-scheme`; if you use class-based dark mode, declare `@custom-variant dark (&:where(.dark, .dark *));` in your CSS so both your app and these overrides agree.
