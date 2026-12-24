import { test } from "node:test";
import assert from "node:assert/strict";
import {
    isFunction,
    secureRandom,
    ffOptions,
    escapeHtml,
    functioning,
    valuing,
    alpining,
} from "../src/js/util.js";

// Tests for internal helpers ported verbatim from the framework's util.js.

// --- isFunction ---

test("isFunction: functions are functions", () => {
    assert.equal(isFunction(() => {}), true);
    assert.equal(isFunction(function named() {}), true);
    assert.equal(isFunction(class {}), true);
});

test("isFunction: null, undefined, and non-functions are not", () => {
    assert.equal(isFunction(null), false);
    assert.equal(isFunction(undefined), false);
    assert.equal(isFunction("() => {}"), false);
    assert.equal(isFunction(123), false);
    assert.equal(isFunction({}), false);
});

// --- secureRandom ---

test("secureRandom: max 1 always yields 0", () => {
    for (let i = 0; i < 20; i++) assert.equal(secureRandom(1), 0);
});

test("secureRandom: values are integers within [0, max)", () => {
    for (let i = 0; i < 200; i++) {
        const v = secureRandom(7);
        assert.ok(Number.isInteger(v));
        assert.ok(v >= 0 && v < 7, `out of range: ${v}`);
    }
});

test("secureRandom: small range across many draws covers it", () => {
    const seen = new Set();
    for (let i = 0; i < 500; i++) seen.add(secureRandom(5));
    assert.ok(seen.size >= 4, `only saw ${[...seen]} in 500 draws`);
});

// --- ffOptions ---

test("ffOptions: already-parsed arrays pass through unchanged", () => {
    const parsed = [{ value: 1, label: "Satu" }];
    assert.equal(ffOptions(parsed), parsed);
});

test("ffOptions: pipe-separated values become value=label pairs", () => {
    assert.deepEqual(ffOptions("a|b|c"), [
        { value: "a", label: "a" },
        { value: "b", label: "b" },
        { value: "c", label: "c" },
    ]);
});

test("ffOptions: label#value pairs are split", () => {
    assert.deepEqual(ffOptions("Merah#R1|Putih#W1"), [
        { label: "Merah", value: "R1" },
        { label: "Putih", value: "W1" },
    ]);
});

test("ffOptions: empty and null configs become empty arrays", () => {
    assert.deepEqual(ffOptions(""), []);
    assert.deepEqual(ffOptions(null), []);
    assert.deepEqual(ffOptions(undefined), []);
});

// --- escapeHtml ---

test("escapeHtml: escapes all five dangerous characters", () => {
    assert.equal(
        escapeHtml(`<&>"'`),
        "&lt;&amp;&gt;&quot;&#39;",
    );
});

test("escapeHtml: null and undefined become empty strings", () => {
    assert.equal(escapeHtml(null), "");
    assert.equal(escapeHtml(undefined), "");
});

test("escapeHtml: numbers are stringified", () => {
    assert.equal(escapeHtml(42), "42");
});

// --- functioning (used by template expressions) ---

test("functioning: function gets caller args with b appended last", () => {
    const f = functioning((x, y) => [x, y], "B");
    assert.deepEqual(f("X"), ["X", "B"]);
});

test("functioning: null and constants become value-returning thunks", () => {
    assert.equal(functioning(null, "B")(), null);
    assert.equal(functioning(undefined)(), null);
    assert.equal(functioning(42)(), 42);
    assert.equal(functioning("k")(), "k");
});

// --- valuing (used by template expressions) ---

test("valuing: function is called with b first", () => {
    assert.deepEqual(valuing((...c) => c, "B", "x", "y"), ["B", "x", "y"]);
});

test("valuing: constant input returns b", () => {
    assert.equal(valuing("k", "B"), "B");
    assert.equal(valuing(null, "fallback"), "fallback");
});

// --- alpining (used by template expressions) ---

test("alpining: keeps only truthy object entries", () => {
    assert.deepEqual(alpining({ a: 1, b: 0, c: "" }), { a: 1 });
});

test("alpining: string args become true flags", () => {
    assert.deepEqual(alpining("foo", { b: 2 }), { foo: true, b: 2 });
});

test("alpining: falsy values and empty strings are skipped", () => {
    assert.deepEqual(alpining("", null, { x: undefined }), {});
});
