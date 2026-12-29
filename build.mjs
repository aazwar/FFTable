import { build } from "esbuild";
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

/** Slice a top-level `@layer name{...}` block out of minified CSS. */
function layerBlock(css, name) {
    const open = `@layer ${name}{`;
    const at = css.indexOf(open);
    if (at < 0) throw new Error(`@layer ${name} not found in compiled css`);
    let depth = 0, i = at + open.length - 1;
    for (; i < css.length; i++) {
        if (css[i] === "{") depth++;
        else if (css[i] === "}") { depth--; if (depth === 0) break; }
    }
    return { inner: css.slice(at + open.length, i), start: at, end: i + 1 };
}

/** Split a selector on top-level commas only — preflight nests commas inside
    functional pseudos (select:is([multiple],[size])); a naive split mangles
    such selectors, and one invalid selector silently drops the whole rule. */
function splitTop(sel) {
    const parts = [];
    let depth = 0, start = 0;
    for (let i = 0; i < sel.length; i++) {
        const c = sel[i];
        if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth--;
        else if (c === "," && depth === 0) {
            parts.push(sel.slice(start, i));
            start = i + 1;
        }
    }
    parts.push(sel.slice(start));
    return parts;
}

// Preflight selectors get scoped to the grid root so the shipped stylesheet
// stops resetting the host page; the grid keeps its own reset inside .ff-scope.
// Handles flat rules and block at-rules (v4 preflight carries @supports).
function scopeRules(inner) {
    let out = "", i = 0;
    while (i < inner.length) {
        if (inner[i] === "@") {
            const brace = inner.indexOf("{", i);
            let depth = 1, j = brace + 1;
            for (; j < inner.length; j++) {
                if (inner[j] === "{") depth++;
                else if (inner[j] === "}") { depth--; if (depth === 0) break; }
            }
            out += inner.slice(i, brace + 1) + scopeRules(inner.slice(brace + 1, j)) + "}";
            i = j + 1;
        } else {
            const brace = inner.indexOf("{", i);
            const close = inner.indexOf("}", brace);
            const sel = inner.slice(i, brace);
            const scoped = sel.trim() === "html,:host"
                ? ":where(.ff-scope)"
                : splitTop(sel).map((s) => `:where(.ff-scope) ${s.trim()}`).join(",");
            out += scoped + inner.slice(brace, close + 1);
            i = close + 1;
        }
    }
    return out;
}
function scopeBase(inner) {
    if (/@(media|keyframes)/.test(inner)) throw new Error("unexpected at-rule inside base layer");
    return scopeRules(inner);
}

/** Scope preflight, unlayer utilities (they must beat unlayered host resets
    like Bootstrap's reboot regardless of specificity), emit fftable-base.css
    (tokens + component rules, no reset/utilities) for merged-Tailwind pages. */
function isolateCss(css) {
    const props = layerBlock(css, "properties");
    const theme = layerBlock(css, "theme");
    const base = layerBlock(css, "base");
    const utils = layerBlock(css, "utilities");
    const head = css.slice(0, props.start);
    const tail = css.slice(utils.end);
    if (/@layer/.test(utils.inner) || /@layer/.test(tail)) throw new Error("unexpected nested layer");
    const cssOut = head
        + css.slice(props.start, theme.start)
        + css.slice(theme.start, base.start)
        + `@layer base{${scopeBase(base.inner)}}`
        + utils.inner
        + tail;
    const baseCss = head
        + "/* Tokens + component rules only: no preflight, no utilities. For pages\n"
        + "   that generate the grid's utilities with their own Tailwind build\n"
        + "   (@source scanning dist/fftable.js) — theming.md \"Tailwind parent\". */\n"
        + theme.inner
        + tail;
    return { css: cssOut, baseCss };
}

mkdirSync("dist/vendor", { recursive: true });

// IIFE for no-build consumers (demo, CDN): browser.js exposes window.FFTable
// and the template-expression helpers. HTML templates inline as strings.
await build({
    entryPoints: ["src/js/browser.js"],
    bundle: true,
    format: "iife",
    minify: true,
    outfile: "dist/fftable.min.js",
    loader: { ".html": "text" },
});

// ESM for bundler/npm consumers (component + i18n dictionary). Alpine stays
// external: the consumer's bundler resolves the peer dependency to their own
// instance, so an Alpine app and these grids share one runtime.
await build({
    entryPoints: ["src/js/esm.js"],
    bundle: true,
    format: "esm",
    external: ["alpinejs"],
    outfile: "dist/fftable.js",
    loader: { ".html": "text" },
});

// The React wrapper island: imports the package root by name — kept external
// so "." and "./react" share one core copy (one mount sequence, one started
// flag). react and alpinejs stay external to the consumer's runtime.
await build({
    entryPoints: ["src/js/react.js"],
    bundle: true,
    format: "esm",
    external: ["react", "alpinejs", "@aazwar/fftable"],
    outfile: "dist/react.js",
    loader: { ".html": "text" },
});

// Hand-written d.ts for the ESM entry; src/types/fftable.d.ts is the source
// of truth and package.json points "types" at this copy.
cpSync("src/types/fftable.d.ts", "dist/fftable.d.ts");
cpSync("src/types/react.d.ts", "dist/react.d.ts");

// Compiled CSS for consumers without Tailwind.
execSync(
    "pnpm exec tailwindcss -i src/css/full.css -o dist/fftable.css --minify",
    { stdio: "inherit" },
);

// CSS isolation: keep the grid's reset inside .ff-scope, let utilities win
// against unlayered host resets. Emits dist/fftable-base.css alongside.
{
    const { css, baseCss } = isolateCss(readFileSync("dist/fftable.css", "utf8"));
    writeFileSync("dist/fftable.css", css);
    writeFileSync("dist/fftable-base.css", baseCss);
}

// Merged-Tailwind proof: a page whose OWN Tailwind build generates the grid's
// utilities by scanning dist/fftable.js (npm-consumer path — no sources).
execSync(
    "pnpm exec tailwindcss -i demo/tailwind-dist.css -o demo/tailwind-dist-built.css --minify",
    { stdio: "inherit" },
);

// Demo proof of the OTHER path: a consumer with their own Tailwind build
// (emerald retheme via token overrides) — see demo/tailwind.css.
execSync(
    "pnpm exec tailwindcss -i demo/tailwind.css -o demo/tailwind-built.css --minify",
    { stdio: "inherit" },
);

// Alpine for the demo page (the package's only runtime peer), plus the CSP
// build for pages that must run without 'unsafe-eval' (demo/csp.html).
cpSync("node_modules/alpinejs/dist/cdn.min.js", "dist/vendor/alpine.min.js");
cpSync("node_modules/@alpinejs/csp/dist/cdn.min.js", "dist/vendor/alpine-csp.min.js");

console.log("build done: dist/fftable.min.js, dist/fftable.js, dist/react.js, dist/fftable.d.ts, dist/react.d.ts, dist/fftable.css, dist/fftable-base.css, dist/vendor/alpine.min.js, dist/vendor/alpine-csp.min.js");
