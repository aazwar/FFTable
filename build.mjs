import { build } from "esbuild";
import { execSync } from "node:child_process";
import { cpSync, mkdirSync } from "node:fs";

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

console.log("build done: dist/fftable.min.js, dist/fftable.js, dist/react.js, dist/fftable.d.ts, dist/react.d.ts, dist/fftable.css, dist/vendor/alpine.min.js, dist/vendor/alpine-csp.min.js");
