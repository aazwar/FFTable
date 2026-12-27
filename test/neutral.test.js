// @ts-nocheck
// Neutral templates + Alpine injection point (roadmap Q2–Q3):
//  - template helpers live on the component scope (window no longer needed)
//  - the grid's single Alpine coupling is injectable via setAlpine()
//  - the ESM mount()/unmount() path needs no script-tag entry at all
import assert from "node:assert/strict";
import { test, after } from "node:test";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

// jsdom globals before importing the component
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
// Alpine's module scope builds its scheduler at import time — Node has no
// MutationObserver, jsdom does.
globalThis.MutationObserver = dom.window.MutationObserver;
globalThis.ShadowRoot = dom.window.ShadowRoot;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
Element.prototype.scroll = () => {};
Element.prototype.scrollTo = () => {};
window.addEventListener = window.addEventListener.bind(window);

const { FFTable, setAlpine } = await import("../src/js/fftable.js");
const { valuing, alpining, functioning } = await import("../src/js/util.js");
const esm = await import("../src/js/esm.js");
const { mount, unmount } = esm;

test("the ESM entry exports every value its types declare", () => {
    // dist/fftable.d.ts is hand-written: a name it declares but the entry does not
    // export compiles in every consumer and fails at runtime — FFTable went missing that way
    const declared = [
        ...readFileSync(new URL("../src/types/fftable.d.ts", import.meta.url), "utf8").matchAll(/^export (?:function|const) (\w+)/gm),
    ].map((m) => m[1]);
    assert.ok(declared.includes("FFTable"), "the parse reads the d.ts's exported values");
    for (const name of declared) {
        assert.notEqual(esm[name], undefined, name);
    }
});

function makeGrid(extra = {}) {
    document.body.innerHTML = `<div id="host"><div id="nt" data-fftable></div></div>`;
    const grid = FFTable({
        fields: [
            { name: "id", pk: true },
            { name: "name" },
        ],
        form: { pk: "id", url: "/nt" },
        table: {
            containerId: "nt",
            url: "/rows",
            pageSize: 10,
            ...(extra.table ?? {}),
        },
        ...(extra.top ?? {}),
    });
    grid.init();
    return grid;
}

function stubWire() {
    globalThis.fetch = async () =>
        new Response(
            JSON.stringify({
                success: true,
                data: { subset: [{ id: 1, name: "Alpha" }], total: 1 },
            }),
            { headers: { "Content-Type": "application/json" } },
        );
}

test("template helpers are component methods (identical to the util exports)", () => {
    stubWire();
    globalThis.csrfToken = "t";
    const grid = makeGrid();
    assert.equal(grid.valuing, valuing);
    assert.equal(grid.alpining, alpining);
    assert.equal(grid.functioning, functioning);
    // they actually work through the component scope
    assert.equal(grid.valuing((v) => v * 2, 21), 42);
    assert.deepEqual(grid.alpining("a", { b: true }), { a: true, b: true });
    grid.cleanup(); // keep the per-process grid counter honest for later tests
});

test("setAlpine closes the window.Alpine coupling for the first fetch", async () => {
    stubWire();
    assert.equal(globalThis.window.Alpine, undefined); // no window fallback exists
    let lookedUp = 0;
    let proxiedFetch = null;
    const fakeAlpine = {
        $data(el) {
            lookedUp++;
            const child = el.querySelector?.("[data-fftable]") ?? el;
            return {
                meta: {},
                table: { containerId: child.id === "nt" ? "nt" : "" },
                fetch: () => (proxiedFetch = true),
            };
        },
    };
    setAlpine(fakeAlpine);
    const grid = makeGrid();
    await new Promise((r) => setTimeout(r, 10)); // the deferred first fetch
    assert.ok(lookedUp > 0); // the injected instance was consulted
    assert.ok(proxiedFetch); // the fetch ran through the injected proxy
    setAlpine(null); // restore the window fallback for other tests
    grid.cleanup(); // keep the per-process grid counter honest for later tests
});

test("mount never restarts a running Alpine instance", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="s1"></div>`;
    const el1 = document.getElementById("s1");
    mount(el1, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "s1", url: "/rows" },
    });
    await new Promise((r) => setTimeout(r, 20));
    // the app's Alpine is running now — a second start would re-init everything
    const realStart = esm.Alpine.start;
    let restarted = false;
    esm.Alpine.start = () => (restarted = true);
    document.body.innerHTML = `<div id="s2"></div>`;
    const el2 = document.getElementById("s2");
    mount(el2, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "s2", url: "/rows" },
    });
    assert.equal(restarted, false); // initTree path, not start()
    esm.Alpine.start = realStart;
    unmount(el1); // keep the per-process grid counter honest for later tests
    unmount(el2);
});

test("remount tears the old grid down and keeps the urlState gate honest", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="r1"></div>`;
    const el = document.getElementById("r1");
    const first = mount(el, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "r1", url: "/rows" },
    });
    await new Promise((r) => setTimeout(r, 20));
    const second = mount(el, { // StrictMode-style remount on the same element
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "r1", url: "/rows" },
    });
    assert.notEqual(first, second);
    assert.equal(first.state.cleaned, true); // the old grid was cleaned up
    unmount(el);
    assert.equal(second.state.cleaned, true);
    // counter back to 0 — a fresh mount regains first-grid privileges
    document.body.innerHTML = `<div id="r2"></div>`;
    const fresh = mount(document.getElementById("r2"), {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "r2", url: "/rows" },
    });
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(fresh.urlState, true);
});

test("mount runs a real grid end to end on the real Alpine instance", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="g1"></div>`;
    const el1 = document.getElementById("g1");
    const grid1 = mount(el1, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "g1", url: "/rows" },
    });
    assert.ok(el1.getAttribute("x-data")?.startsWith("fftable_")); // unique per mount
    assert.ok(el1.innerHTML.includes("x-init")); // grid markup injected
    await new Promise((r) => setTimeout(r, 30)); // Alpine init + first fetch
    assert.equal(grid1.rows.length, 1); // the grid actually loaded data
    // jsdom+Alpine: the reactive render flush is incomplete here (skeleton
    // stays) — real-browser rendering is proven by demo/examples/esm-mount.html
    // second mount: unique name, no re-start of the first grid
    document.body.innerHTML = `<div id="g2"></div>`;
    const el2 = document.getElementById("g2");
    mount(el2, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "g2", url: "/rows" },
    });
    assert.ok(el2.getAttribute("x-data")?.startsWith("fftable_"));
    // unmount tears the tree down
    unmount(el2);
    assert.equal(el2.getAttribute("x-data"), null);
    assert.equal(el2.innerHTML, "");
    unmount(el1); // keep the per-process grid counter honest for later tests
});

after(() => {
    delete globalThis.fetch;
    delete globalThis.csrfToken;
});
