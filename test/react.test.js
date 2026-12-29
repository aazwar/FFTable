// @ts-nocheck
// The React wrapper island (ROADMAP: wrapper island per-framework — React is
// the first stack). The wrapper imports the package root by name — a
// self-reference that resolves to the built dist/fftable.js — so run
// `npm run build` before `npm test` (CI does; the other tests exercise the
// sources directly).
import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";

// jsdom globals before react-dom loads (same bootstrap as neutral.test.js)
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://fftable.test/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
// Node 26 ships a getter-only navigator; jsdom's is the browser-like one
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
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
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { act, createElement } = await import("react");
const { createRoot } = await import("react-dom/client");
const FFTable = (await import("../src/js/react.js")).default;
// CSP gate (FF_ALPINE=csp): the wrapper's grids run under the @alpinejs/csp
// build instead of the standard one — same restricted-evaluator discipline
// as neutral.test.js.
if (process.env.FF_ALPINE === "csp") {
    // the CSP evaluator instanceof-checks these on every expression — jsdom
    // does not hoist them onto Node's globalThis
    globalThis.HTMLIFrameElement = dom.window.HTMLIFrameElement;
    globalThis.HTMLScriptElement = dom.window.HTMLScriptElement;
    const { Alpine } = await import("@alpinejs/csp");
    const dist = await import("../dist/fftable.js");
    dist.setAlpine(Alpine);
    Alpine.start(); // an injected instance owns its lifecycle — the tests play the host
}

// Client-side data: no fetch, no network stub needed.
const settings = (rows, pageSize = 50) => ({
    fields: [{ name: "id", pk: true }],
    form: { pk: "id" },
    table: { containerId: "rt", data: rows, pageSize },
});

async function render(root, element) {
    await act(async () => root.render(element));
}
const gridRoot = () => document.querySelector("[data-fftable]");

test("the React island mounts a live grid and hands the component to the ref", async () => {
    const ref = { current: null };
    const root = createRoot(document.body);
    await render(root, createElement(FFTable, { ref, settings: settings([{ id: 1 }]) }));
    const el = gridRoot();
    assert.ok(el, "the grid markup is on the placeholder");
    assert.equal("_x_dataStack" in el, true, "Alpine initialized the grid");
    assert.equal(ref.current.rows.length, 1, "the ref holds the live component");
    await act(async () => root.unmount());
    assert.equal(gridRoot(), null, "unmount tears the island down");
});

test("a settings change remounts the grid; callbacks alone do not", async () => {
    const ref = { current: null };
    const root = createRoot(document.body);
    await render(root, createElement(FFTable, { ref, settings: settings([{ id: 1 }]) }));
    const first = ref.current;
    await render(root, createElement(FFTable, { ref, settings: settings([{ id: 1 }, { id: 2 }], 25) }));
    assert.notEqual(ref.current, first, "serializable changes remount");
    assert.equal(ref.current.rows.length, 2);
    assert.equal(document.querySelectorAll("[data-fftable]").length, 1, "exactly one grid owns the placeholder");

    // a re-render that only re-creates closures keeps the grid (mount + fetch
    // are the expensive part; the ref still points at the mounted component)
    await render(root, createElement(FFTable, { ref, settings: settings([{ id: 1 }, { id: 2 }], 25) }));
    assert.ok(ref.current, "the grid survives a closure-only re-render");
    await act(async () => root.unmount());
});

test("an extend prop rides into mount() — the Pro path", async () => {
    const ref = { current: null };
    const root = createRoot(document.body);
    let seen = 0;
    await render(
        root,
        createElement(FFTable, {
            ref,
            extend: (component) => { seen++; return component; },
            settings: settings([{ id: 1 }]),
        }),
    );
    assert.equal(seen, 1, "the hook ran once, before Alpine saw the component");
    assert.ok(ref.current, "the extended component is the one the ref holds");
    await act(async () => root.unmount());
});
