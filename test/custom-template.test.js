import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { injectTemplate } from "../src/js/util.js";

const dom = new JSDOM("");
const doc = dom.window.document;

test("no template child: the shipped template fills the placeholder, id hands off", () => {
    const el = doc.createElement("div");
    el.id = "grid-shell";
    injectTemplate(el, '<div class="ff-grid"></div>');
    assert.equal(el.innerHTML, '<div class="ff-grid"></div>');
    assert.equal(el.hasAttribute("id"), false);
});

test("an inline <template> replaces the shipped markup", () => {
    const el = doc.createElement("div");
    el.innerHTML = '<template><table class="table table-hover"></table></template>';
    injectTemplate(el, '<div class="ff-grid"></div>');
    assert.equal(el.innerHTML, '<table class="table table-hover"></table>');
});

test("nested Alpine templates survive the swap verbatim", () => {
    const el = doc.createElement("div");
    el.innerHTML = '<template><template x-for="col in cols"><th></th></template></template>';
    injectTemplate(el, "");
    assert.ok(el.innerHTML.includes("x-for"), "inner x-for preserved");
});

test("both entry points route injection through injectTemplate", () => {
    for (const entry of ["../src/js/browser.js", "../src/js/esm.js"]) {
        const src = readFileSync(new URL(entry, import.meta.url), "utf8");
        assert.ok(src.includes("injectTemplate(el, tableHtml)"), entry);
        assert.ok(!src.includes("el.innerHTML = tableHtml"), entry);
    }
});
