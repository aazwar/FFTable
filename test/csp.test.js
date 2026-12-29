// @ts-nocheck
// CSP gate (roadmap: one template, no fork). The CSP Alpine build evaluates
// template expressions with a restricted parser — no optional chaining, no
// `??`, no arrows, no template literals, no regex literals, no
// multi-statement handlers — throws on x-html, and prohibits global
// references (Math/Object/String/…). This test runs every template
// expression through that exact parser so a CSP-unsafe expression can never
// land; runtime-level behavior is covered by FF_ALPINE=csp runs of the
// real-Alpine suites (neutral, react).
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

const dist = readFileSync(
    new URL("../node_modules/@alpinejs/csp/dist/module.cjs.js", import.meta.url),
    "utf8",
);
const start = dist.indexOf("// packages/csp/src/parser.js");
const end = dist.indexOf("// packages/csp/src/evaluator.js");
assert.ok(
    start > 0 && end > start,
    "cannot locate the CSP parser inside @alpinejs/csp dist — update the markers after a package upgrade",
);
const parserSrc = dist.slice(start, end);
const { Tokenizer, Parser } = await import(
    "data:text/javascript;base64," +
        Buffer.from(parserSrc + "\nexport { Tokenizer, Parser };").toString("base64")
);

const html = readFileSync(new URL("../src/templates/table.html", import.meta.url), "utf8");
const attrRe = /(?:^|\s)((?:x-[\w:.\-]+|:[\w\-]+(?:\.[\w.\-]+)*))="([^"]*)"/g;
const parseFailures = [];
const globalUses = [];
for (const m of html.matchAll(attrRe)) {
    const name = m[1];
    const value = m[2];
    if (!value.trim() || name.startsWith("x-transition") || name === "x-cloak" || name === "x-ref") continue;
    if (name === "x-html") {
        parseFailures.push(`${name}="${value}" — x-html is hard-disabled in the CSP build, use x-ff-html`);
        continue;
    }
    // x-for evaluates the iterable part; x-model evaluates "<expr> = __placeholder"
    const exprs =
        name === "x-for"
            ? [value.split(/\s+in\s+/).slice(1).join(" in ")]
            : name === "x-model"
              ? [value + " = __placeholder"]
              : [value];
    for (const e of exprs) {
        const globalCall = /(?<![\w$.])(Math|Object|String|Boolean|Number|JSON|parseInt|parseFloat|window|document)\s*\(/.exec(e);
        if (globalCall) globalUses.push(`${name}="${e}" — ${globalCall[1]} is unreachable under CSP`);
        try {
            new Parser(new Tokenizer(e).tokenize()).parse();
        } catch (err) {
            parseFailures.push(`${name}="${e}" — ${err.message}`);
        }
    }
}

test("every template expression parses under the CSP Alpine build", () => {
    assert.deepEqual(parseFailures, []);
});

test("template expressions reference no globals (prohibited in the CSP build)", () => {
    assert.deepEqual(globalUses, []);
});
