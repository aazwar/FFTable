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
// CSP gate (FF_ALPINE=csp): swap the real Alpine for the @alpinejs/csp
// build — the whole real-Alpine surface then runs under the restricted
// evaluator (no eval, no globals) and every behavior test must still pass.
if (process.env.FF_ALPINE === "csp") {
    // the CSP evaluator instanceof-checks these on every expression — jsdom
    // does not hoist them onto Node's globalThis
    globalThis.HTMLIFrameElement = dom.window.HTMLIFrameElement;
    globalThis.HTMLScriptElement = dom.window.HTMLScriptElement;
    const { Alpine } = await import("@alpinejs/csp");
    esm.setAlpine(Alpine);
    Alpine.start(); // an injected instance owns its lifecycle — the tests play the host
}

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

/** Settle once `ready()` holds. Polled: Alpine's init and the stubbed fetch land
 *  through microtasks and timers, at whatever pace a loaded runner keeps them. */
async function until(ready, what) {
    for (const t0 = Date.now(); !ready(); ) {
        if (Date.now() - t0 > 2000) assert.fail(`never happened: ${what}`);
        await new Promise((r) => setTimeout(r, 5));
    }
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
    await until(() => proxiedFetch, "the deferred first fetch");
    assert.ok(lookedUp > 0); // the injected instance was consulted
    assert.ok(proxiedFetch); // the fetch ran through the injected proxy
    setAlpine(null); // restore the window fallback for other tests
    grid.cleanup(); // keep the per-process grid counter honest for later tests
});

// The fake-Alpine mount simulation runs a live CSP observer concurrently
// (started at the switch above): its x-data="fftable_9" stamp carries no real
// registration and the CSP evaluator throws where the standard one yields
// {}. The healing it models rides the real instance in react.test.js — also
// under FF_ALPINE=csp.
const testRebinds = process.env.FF_ALPINE === "csp" ? test.skip : test;
testRebinds("setAlpine rebinds the mount path: registration and lifecycle ride the injected instance", async () => {
    stubWire();
    const calls = { data: [], start: 0, mutateDom: 0, destroyTree: 0 };
    const fake = {
        version: "fake",
        data: (name) => calls.data.push(name),
        mutateDom: (fn) => { calls.mutateDom++; fn(); },
        destroyTree: () => calls.destroyTree++,
        start: () => calls.start++,
    };
    const original = esm.Alpine; // live binding: reads the working instance
    esm.setAlpine(fake); // the entry's setAlpine: rebinds mount AND the component runtime
    try {
        document.body.innerHTML = `<div id="inj"></div>`;
        const el = document.getElementById("inj");
        const grid = mount(el, {
            fields: [{ name: "id", pk: true }],
            form: { pk: "id" },
            table: { containerId: "inj", data: [{ id: 1 }], pageSize: 50 },
        });
        assert.ok(calls.data[0].startsWith("fftable_")); // registered on the injected instance, not the bundled copy
        assert.equal(calls.start, 0); // the injected instance owns its lifecycle: never started for them
        assert.equal(calls.mutateDom, 1); // the template injection ran through it too
        assert.equal(grid.rows.length, 0); // nothing bound it yet (a fake Alpine never inits)
        unmount(el);
        assert.equal(calls.destroyTree, 1); // teardown rides the injected instance as well

        // a node the host's boot already walked carries _x_marker and would be
        // skipped by every later initTree — mount clears the stamp and binds
        document.body.innerHTML = `<div id="inj2" x-data="fftable_9"></div>`;
        const stamped = document.getElementById("inj2");
        stamped._x_marker = 7;
        calls.initTree = 0;
        fake.initTree = (target) => { calls.initTree++; target._x_dataStack = [grid2]; };
        const grid2 = mount(stamped, { fields: [{ name: "id", pk: true }], form: { pk: "id" }, table: { containerId: "inj2", data: [{ id: 1 }], pageSize: 50 } });
        await until(() => calls.initTree === 1, "the stamped node was healed with an explicit initTree");
        assert.equal("_x_marker" in stamped, false); // the stamp is gone
        assert.equal("_x_dataStack" in stamped, true); // the fake bound it
        unmount(stamped);
    } finally {
        esm.setAlpine(original); // restore the bundled default for later tests
    }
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
    await until(() => "_x_dataStack" in el1, "Alpine initialized the first grid");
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
    await until(() => "_x_dataStack" in el, "Alpine initialized the first grid");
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
    await until(() => fresh.urlState === true, "the fresh grid took first-grid privileges");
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
    await until(() => grid1.rows.length === 1, "Alpine init + the first fetch");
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

test("pagehide tears a leaving grid down, but not one entering the back/forward cache", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    const grid = makeGrid();
    await until(() => grid.state.rowState.length > 0, "the first page");
    grid.state.rowState[0].selected = true;
    window.dispatchEvent(new dom.window.PageTransitionEvent("pagehide", { persisted: true }));
    assert.equal(grid.state.cleaned, undefined); // only frozen: Back brings back its selection and its listeners
    assert.equal(grid.state.rowState[0].selected, true);
    window.dispatchEvent(new dom.window.PageTransitionEvent("pagehide", { persisted: false }));
    assert.equal(grid.state.cleaned, true);
    assert.equal(grid.state.rowState.length, 0);
});

test("a response that lands after cleanup paints nothing and leaves the next page's URL alone", async () => {
    let release = null;
    globalThis.fetch = () => new Promise((r) => (release = r));
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="late"></div>`;
    const el = document.getElementById("late");
    const grid = mount(el, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: { containerId: "late", url: "/rows", sort: [{ col: "id", sort: "asc" }] },
    });
    await until(() => release, "the first request");
    assert.equal(grid.urlState, true); // the one grid of its page: it does bookmark its state
    unmount(el);
    history.replaceState({ key: "next-route" }, "", "/next"); // the app moved on
    try {
        release(
            new Response(JSON.stringify({ success: true, data: { subset: [{ id: 1 }], total: 1 } }), {
                headers: { "Content-Type": "application/json" },
            }),
        );
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(grid.rows.length, 0); // nothing painted on the dead grid
        assert.equal(location.search, ""); // its state was not bookmarked into the new route
        assert.deepEqual(history.state, { key: "next-route" });
    } finally {
        history.replaceState(null, "", "/");
    }
});

test("form.onFirstLoad runs once: after the first fetch, or right at init with deferLoading", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    let calls = 0;
    const settings = {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id", onFirstLoad: (data) => (calls++, data) },
    };
    // both placeholders are inserted and mounted in one tick, as onMounted and
    // useLayoutEffect do (mount() keeps Alpine from initializing them twice)
    document.body.innerHTML = `<div id="once"></div>`;
    const el1 = document.getElementById("once");
    const first = mount(el1, { ...settings, table: { containerId: "once", url: "/rows" } });
    await until(() => calls === 1, "afterConstruct ran and the first fetch landed");
    assert.equal(calls, 1);
    await first.fetch();
    assert.equal(calls, 1); // a later fetch is not a first load
    unmount(el1);

    document.body.innerHTML = `<div id="twice"></div>`;
    const el2 = document.getElementById("twice");
    const deferred = mount(el2, {
        ...settings,
        table: { containerId: "twice", url: "/rows", deferLoading: true },
    });
    await until(() => calls === 2, "init ran with deferLoading");
    assert.equal(calls, 2); // init was the moment; afterConstruct did not add a second
    await deferred.fetch();
    assert.equal(calls, 2);
    unmount(el2);
});

test("a row checkbox selects in multiple mode: the template hands the change event to the handler", async () => {
    globalThis.fetch = async () =>
        new Response(
            JSON.stringify({ success: true, data: { subset: [{ id: 1, name: "Alpha" }, { id: 2, name: "Beta" }], total: 2 } }),
            { headers: { "Content-Type": "application/json" } },
        );
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="cb"></div>`;
    const el = document.getElementById("cb");
    const grid = mount(el, {
        fields: [{ name: "id", pk: true }, { name: "name" }],
        form: { pk: "id" },
        table: { containerId: "cb", url: "/rows", selection: "multiple", selectionCheckbox: true },
    });
    try {
        const boxes = () => el.querySelectorAll('input[type="checkbox"][x-model^="state.rowState"]');
        await until(() => boxes().length === 2, "Alpine rendered the grid and its first page");
        assert.equal(boxes().length, 2, "one per row");
        for (const box of boxes()) {
            box.checked = true; // what the browser does before `change`
            box.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
        }
        assert.deepEqual(grid.selection, [0, 1]); // x-model ran first; the handler kept the checked state
    } finally {
        unmount(el);
    }
});

test("mount initializes a grid exactly once, even right after a teardown", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="again"></div>`;
    const el = document.getElementById("again");
    mount(el, { fields: [{ name: "id", pk: true }], form: { pk: "id" }, table: { containerId: "again", url: "/rows" } });
    await until(() => "_x_dataStack" in el, "Alpine initialized the first grid");
    // StrictMode-style: unmount and mount again in one tick, then remount a live grid
    unmount(el);
    const again = mount(el, { fields: [{ name: "id", pk: true }], form: { pk: "id" }, table: { containerId: "again", url: "/rows" } });
    await until(() => again.rows.length === 1, "the remounted grid's init ran, and fetched");
    assert.equal(again.rows.length, 1); // the returned object is the live one
    const live = mount(el, { fields: [{ name: "id", pk: true }], form: { pk: "id" }, table: { containerId: "again", url: "/rows" } });
    await until(() => live.rows.length === 1 && el.querySelectorAll("tbody tr[data-index]").length > 0, "the live grid rendered its page");
    assert.equal(live.rows.length, 1);
    assert.equal(again.state.cleaned, true); // the live grid it replaced was torn down
    assert.equal(el.querySelectorAll("tbody tr[data-index]").length, 1); // one grid on the page, not two sets of rows
    unmount(el);
});

test("a toolbar button without show is visible, and show() decides per render", async () => {
    globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true, data: { subset: [{ id: 1 }], total: 1 } }), { headers: { "Content-Type": "application/json" } });
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="tb"></div>`;
    const el = document.getElementById("tb");
    mount(el, {
        fields: [{ name: "id", pk: true }],
        form: { pk: "id" },
        table: {
            containerId: "tb",
            url: "/rows",
            toolbar: [{ title: "Plain" }, { title: "Never", show: () => false }, { title: "Till one is picked", show: (count) => count === 0 }],
        },
    });
    try {
        const button = (title) => [...el.querySelectorAll("button")].find((b) => b.textContent.trim() === title);
        await until(() => button("Plain"), "Alpine rendered the toolbar");
        assert.equal(button("Plain").style.display, ""); // no show(): shown
        assert.equal(button("Never").style.display, "none");
        assert.equal(button("Till one is picked").style.display, "");
    } finally {
        unmount(el);
    }
});

test("an RTL locale mirrors the mounted grid, unless the page set its own direction", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="rtl-a"></div><div id="rtl-b" dir="ltr"></div>`;
    const a = document.getElementById("rtl-a");
    const b = document.getElementById("rtl-b");
    const settings = { locale: "ar", fields: [{ name: "id", pk: true }], form: { pk: "id" }, table: { url: "/rows", deferLoading: true } };
    mount(a, { ...settings, table: { ...settings.table, containerId: "rtl-a" } });
    mount(b, { ...settings, table: { ...settings.table, containerId: "rtl-b" } });
    await until(() => a.getAttribute("dir") === "rtl", "afterConstruct mirrored the grid");
    assert.equal(a.getAttribute("dir"), "rtl");
    assert.equal(b.getAttribute("dir"), "ltr"); // the page's own word wins
    unmount(a);
    unmount(b);
});

test("mount() takes an extend hook that patches the component before Alpine sees it", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="ex"></div>`;
    const el = document.getElementById("ex");
    // Pro's extendFFTable wraps init() — the wrap must be in place when Alpine
    // calls init, i.e. applied before registration, not after the call.
    let wrappedInitRan = 0;
    const grid = mount(
        el,
        {
            fields: [{ name: "id", pk: true }],
            form: { pk: "id" },
            table: { containerId: "ex", data: [{ id: 1 }], pageSize: 50 },
        },
        {
            extend: (component) => {
                assert.equal(typeof component.init, "function"); // the raw factory product
                component.__extended = true;
                const origInit = component.init.bind(component);
                component.init = () => { origInit(); wrappedInitRan++; };
                return component;
            },
        },
    );
    await until(() => wrappedInitRan === 1, "Alpine called the wrapped init");
    assert.equal(grid.__extended, true); // the same component object came back
    assert.equal("_x_dataStack" in el, true); // and Alpine bound exactly it
    unmount(el);
});

test("a remount leaves one live binding: the DOM follows mutations through the bound proxy", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="rv"></div>`;
    const el = document.getElementById("rv");
    const settings = (rows) => ({
        fields: [{ name: "id", pk: true }, { name: "name" }],
        form: { pk: "id" },
        table: { containerId: "rv", data: rows, pageSize: 10 },
    });
    mount(el, settings([{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }]));
    await until(() => "_x_dataStack" in el, "the first grid bound");
    mount(el, settings([{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Linus" }]));
    await until(() => el.querySelectorAll("tbody tr").length === 3, "the remount rendered the new data");
    // mutate through the bound proxy — the browser's double-init race bound a
    // live pager over a dead tbody (Alpine's onMutate pass rides a microtask
    // queued ahead of mount's own initTree); the tbody must follow
    el._x_dataStack[0].quick = "grace";
    el._x_dataStack[0].applyQuickFilter();
    await until(() => el.querySelectorAll("tbody tr").length === 1, "the tbody followed the mutation");
    assert.equal(el.querySelector("tbody tr")?.textContent.includes("Grace"), true);
    unmount(el);
});

test("a BETWEEN field renders both range inputs", async () => {
    // regression: the CSP rewrite shared isTextInputField (which excludes
    // op BETWEEN) with the BETWEEN branch itself — the from/to inputs never
    // rendered while the engine tests (fetching.test.js value2) stayed green
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="bt"></div>`;
    const el = document.getElementById("bt");
    const grid = mount(el, {
        fields: [
            { name: "id", pk: true },
            { name: "amount", type: "number", filter: "BETWEEN" }, // the documented contract
        ],
        form: { pk: "id" },
        table: { containerId: "bt", url: "/rows", pageSize: 10, showFilter: true },
    });
    try {
        await until(() => grid.state.rowState.length > 0, "the first page");
        await until(() => document.getElementById("filter_amount2"), "the to-input");
        assert.ok(document.getElementById("filter_amount"), "the from-input renders");
    } finally {
        unmount(el);
    }
});

test("mutations through mount()'s returned component reach the DOM", async () => {
    stubWire();
    globalThis.csrfToken = "t";
    document.body.innerHTML = `<div id="im"></div>`;
    const el = document.getElementById("im");
    // the DOCUMENTED imperative flow: the returned component is the handle —
    // its writes must ride Alpine's reactivity (the React island's ref froze
    // rows exactly here: component state moved, DOM never followed)
    const grid = mount(el, {
        fields: [{ name: "id", pk: true }, { name: "name", searchable: "like" }],
        form: { pk: "id" },
        table: { containerId: "im", data: [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }], pageSize: 10 },
    });
    await until(() => el.querySelectorAll("tbody tr").length === 2, "the grid rendered both rows");
    grid.params.search = "ada";
    grid.doSearch();
    await until(() => el.querySelectorAll("tbody tr").length === 1, "the search through the returned component filtered the DOM");
    assert.equal(el.querySelector("tbody tr")?.textContent.includes("Ada"), true);
    grid.params.search = "";
    grid.doSearch();
    await until(() => el.querySelectorAll("tbody tr").length === 2, "clearing it restores the rows");
    unmount(el);
});

after(() => {
    delete globalThis.fetch;
    delete globalThis.csrfToken;
});
