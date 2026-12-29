// @ts-nocheck
// x-ff-html directive contract (CSP roadmap: raw HTML needs a directive that
// exists on BOTH Alpine builds — core x-html throws under @alpinejs/csp).
// These tests pin the consumer-visible behavior: raw renders as HTML, plain
// stays escaped, updates follow the reactive row, null renders empty, and an
// identical re-evaluation must NOT rebuild (focus inside raw HTML survives).
// Runs under both builds: plain `npm test`, and again via `npm run test:csp`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";

// jsdom globals before importing the component (same bootstrap as neutral.test.js)
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.Node = dom.window.Node;
globalThis.Element = dom.window.Element;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.localStorage = dom.window.localStorage;
globalThis.history = dom.window.history;
globalThis.location = dom.window.location;
globalThis.getComputedStyle = dom.window.getComputedStyle;
globalThis.MutationObserver = dom.window.MutationObserver;
globalThis.ShadowRoot = dom.window.ShadowRoot;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
Element.prototype.scroll = () => {};
Element.prototype.scrollTo = () => {};
window.addEventListener = window.addEventListener.bind(window);

const esm = await import("../src/js/esm.js");
const { mount, unmount } = esm;
if (process.env.FF_ALPINE === "csp") {
    globalThis.HTMLIFrameElement = dom.window.HTMLIFrameElement;
    globalThis.HTMLScriptElement = dom.window.HTMLScriptElement;
    const { Alpine } = await import("@alpinejs/csp");
    esm.setAlpine(Alpine);
    Alpine.start(); // an injected instance owns its lifecycle — the tests play the host
}

function stubWire() {
    globalThis.fetch = async () =>
        new Response(
            JSON.stringify({
                success: true,
                data: { subset: [{ id: 1, rich: "A", plain: "B", gone: "x" }], total: 1 },
            }),
            { headers: { "Content-Type": "application/json" } },
        );
}

async function until(ready, what) {
    for (const t0 = Date.now(); !ready(); ) {
        if (Date.now() - t0 > 2000) assert.fail(`never happened: ${what}`);
        await new Promise((r) => setTimeout(r, 5));
    }
}

const RAW_BTN = `.ff-probe`;
const richFormatter = (v, name, row) => {
    if (row) void row.tickle; // tracked: lets a test force re-evaluation with identical output
    return `<button type="button" class="ff-probe">${v}</button>`;
};

async function probeGrid(formatter = richFormatter) {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="xf"></div>`;
    const el = document.getElementById("xf");
    const grid = mount(el, {
        fields: [
            { name: "id", pk: true },
            { name: "rich", raw: true, formatter },
            { name: "plain", formatter: (v) => `<b>${v}</b>` },
            { name: "gone", raw: true, formatter: () => null },
        ],
        form: { pk: "id" },
        table: { containerId: "xf", url: "/rows", pageSize: 10 },
    });
    await until(() => grid.state.rowState.length > 0, "the first page");
    return { grid, el };
}

const cells = () => [...document.querySelectorAll("tbody tr td")];
const cellFor = (name) => cells()[["id", "rich", "plain", "gone"].indexOf(name)];

test("x-ff-html renders formatter HTML; a plain cell keeps the same string escaped", async () => {
    const { grid, el } = await probeGrid();
    try {
        const rich = cellFor("rich");
        assert.ok(rich.querySelector(`${RAW_BTN}`), "the raw cell renders the element");
        assert.equal(rich.querySelector(RAW_BTN).textContent, "A");
        const plain = cellFor("plain");
        assert.equal(plain.querySelector("b"), null, "the plain cell renders no element");
        assert.equal(plain.textContent.trim(), "<b>B</b>", "the plain cell keeps the markup escaped");
        const gone = cellFor("gone");
        assert.equal(gone.textContent.trim(), "", "a null raw value renders empty, not 'null'");
    } finally {
        unmount(el);
    }
});

test("x-ff-html follows the reactive row: the raw cell updates when the row changes", async () => {
    const { grid, el } = await probeGrid();
    try {
        grid.rows[0].rich = "Z";
        await until(() => cellFor("rich")?.textContent.trim() === "Z", "the raw cell re-rendered");
    } finally {
        unmount(el);
    }
});

test("an identical re-evaluation does not rebuild: focus inside raw HTML survives", async () => {
    const { grid, el } = await probeGrid();
    try {
        const btn = document.querySelector(RAW_BTN);
        btn.focus();
        assert.equal(document.activeElement, btn, "precondition: the raw element is focused");
        grid.rows[0].tickle = 1; // re-runs the effect, same HTML string
        await new Promise((r) => setTimeout(r, 20)); // let the (skipped) effect cycle run
        assert.equal(document.querySelector(RAW_BTN), btn, "the element was not rebuilt");
        assert.equal(document.activeElement, btn, "focus survived the no-op re-evaluation");
    } finally {
        unmount(el);
    }
});
