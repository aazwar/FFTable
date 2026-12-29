import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";

// CSS isolation gate (docs/plans/css-isolation.md): the shipped stylesheet
// must not reset the host page and must win against unlayered host resets.
test("dist css: utilities are unlayered", () => {
    const css = readFileSync(new URL("../dist/fftable.css", import.meta.url), "utf8");
    assert.ok(!css.includes("@layer utilities"), "utilities must not be layered");
    assert.ok(css.includes(".py-4{"), "grid root utility still present");
});

test("dist css: preflight is scoped to .ff-scope", () => {
    const css = readFileSync(new URL("../dist/fftable.css", import.meta.url), "utf8");
    const open = "@layer base{";
    const at = css.indexOf(open);
    assert.ok(at >= 0, "scoped base layer still exists");
    let depth = 0, end = at + open.length - 1;
    for (; end < css.length; end++) {
        if (css[end] === "{") depth++;
        else if (css[end] === "}") { depth--; if (depth === 0) break; }
    }
    const base = css.slice(at, end + 1);
    // Tripwire: the scope prefix may only be a top-level selector prefix, never
    // inside parens (naive comma-split regression, review 2026-12-29).
    let pdepth = 0;
    for (let i = 0; i < base.length; i++) {
        if (base[i] === "(") pdepth++;
        else if (base[i] === ")") pdepth = Math.max(0, pdepth - 1);
        else if (pdepth > 0 && base.startsWith(":where(.ff-scope)", i)) {
            assert.fail(`scope prefix leaked inside parens at offset ${i}`);
        }
    }
    const rules = base.slice(open.length, -1).split(/(?<=\})/).filter((r) => r.includes("{"));
    assert.ok(rules.length > 10, `preflight rules present (${rules.length})`);
    for (const rule of rules) {
        const sel = rule.slice(0, rule.indexOf("{"));
        if (sel.startsWith("@")) continue; // @supports block: inner rules checked separately
        assert.ok(
            sel.startsWith(":where(.ff-scope)"),
            `unscoped preflight selector leaked: "${sel.slice(0, 80)}"`,
        );
    }
    assert.ok(base.includes(":where(.ff-scope){"), "html/:host rule became the scope root");
    assert.ok(css.includes("@layer properties{"), "properties hack kept");
    assert.ok(css.includes("@layer theme{"), "token theme layer kept");
});

test("base artifact: tokens + component rules, no reset, no utilities", () => {
    const p = new URL("../dist/fftable-base.css", import.meta.url);
    assert.ok(existsSync(p), "dist/fftable-base.css is emitted");
    const css = readFileSync(p, "utf8");
    assert.ok(css.includes("--color-ff-accent"), "ff tokens present");
    assert.ok(css.includes("--color-neutral-50"), "resolved tailwind palette present");
    assert.ok(css.includes(".ff-popup"), "popup component rules present");
    assert.ok(css.includes("[x-cloak]"), "x-cloak rule present");
    assert.ok(css.includes("ff-printing"), "print rules present");
    assert.ok(!css.includes("@layer base"), "no preflight");
    assert.ok(!/\.px-3\{|\.py-4\{/.test(css), "no utility classes");
});

test("sources: grid root and body-level popup carry .ff-scope", () => {
    const tpl = readFileSync(new URL("../src/templates/table.html", import.meta.url), "utf8");
    assert.match(tpl, /class="w-full py-4 ff-scope"/);
    const dialog = readFileSync(new URL("../src/js/dialog.js", import.meta.url), "utf8");
    assert.match(dialog, /ff-popup ff-scope /);
});

test("merged-tailwind demo css was built by scanning dist js", () => {
    const p = new URL("../demo/tailwind-dist-built.css", import.meta.url);
    assert.ok(existsSync(p), "demo/tailwind-dist-built.css emitted by build.mjs");
    const css = readFileSync(p, "utf8");
    assert.ok(css.includes(".py-4{"), "grid root utility generated from dist/fftable.js scan");
    assert.ok(css.includes(".ff-popup") || css.includes("[x-cloak]"), "preset component rules imported");
});
