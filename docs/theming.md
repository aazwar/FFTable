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

It contains exactly the utilities the template uses plus the token values, so your pages stay untouched.

**With your own Tailwind** — skip `fftable.css` and let your build scan FFTable's sources, so the grid compiles into *your* stylesheet with *your* theme:

```css
/* your stylesheet */
@import "tailwindcss";
@source "../node_modules/@aazwar/fftable/src/templates/table.html";
@source "../node_modules/@aazwar/fftable/src/js/*.js";
@import "../node_modules/@aazwar/fftable/src/css/preset.css";
```

This is what the demo's `tailwind.html` proves — same markup, compiled by the consumer, zero `!important` fights with a shipped theme.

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
