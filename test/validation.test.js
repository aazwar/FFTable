import { test } from "node:test";
import assert from "node:assert/strict";
import { FFTable } from "../src/js/fftable.js";

// The built-in validation rules and the three ways a page extends them.
globalThis.location = { search: "" };
globalThis.window = { addEventListener() {}, removeEventListener() {} };

/** Validate `value` under one rule (string or object form); resolves { ok, error }. */
async function run(validation, value, data = {}) {
    const grid = FFTable({
        fields: [{ name: "v", validation }, { name: "w" }],
        form: { pk: "v" },
        table: { deferLoading: true },
    });
    grid.init();
    grid.data = { v: value, ...data };
    const ok = await grid.validateField(grid.fields[0], value);
    return { ok, error: grid.errors.v };
}

test("the string syntax splits into rules; a bare rule has no value", () => {
    const grid = FFTable({
        fields: [{ name: "v", validation: "required|email|minLength:3|async:/check" }],
        form: { pk: "v" },
        table: { deferLoading: true },
    });
    grid.init();
    assert.deepEqual(grid.fields[0].validation, {
        required: undefined,
        email: undefined,
        minLength: "3",
        async: { url: "/check" },
    });
});

test("every built-in rule passes and fails as documented, with its caption", async () => {
    const cases = [
        ["required", "", {}, false, "This field is required"],
        ["required", 0, {}, true, undefined], // zero is a value
        ["email", "a@b.co", {}, true, undefined],
        ["email", "nope", {}, false, "Invalid email format"],
        ["email", "", {}, true, undefined], // an empty value passes every rule but required
        ["minLength:3", "ab", {}, false, "Minimum 3 characters"],
        ["maxLength:5", "abcdef", {}, false, "Maximum 5 characters"],
        ["min:1", "0", {}, false, "Minimum 1"],
        ["max:10", "11", {}, false, "Maximum 10"],
        ["pattern:^a.c$", "abc", {}, true, undefined],
        ["pattern:^a.c$", "axc!", {}, false, "Invalid format"],
        ["matches:w", "x", { w: "y" }, false, "Fields must match"],
        ["matches:w", "y", { w: "y" }, true, undefined],
    ];
    for (const [validation, value, data, ok, error] of cases) {
        const got = await run(validation, value, data);
        assert.deepEqual(got, { ok, error }, `${validation} ${JSON.stringify(value)}`);
    }
});

test("a page's own rule, a per-rule message and an async endpoint land in the same errors", async () => {
    assert.deepEqual(await run({ custom: (v) => v === "ok" || "say ok" }, "no"), { ok: false, error: "say ok" });
    assert.deepEqual(await run({ custom: (v) => v === "ok" }, "no"), { ok: false, error: "Invalid value" }); // a bare false → the generic caption
    assert.deepEqual(await run({ minLength: { value: 2, message: "too short" } }, "a"), { ok: false, error: "too short" }); // { value, message }
    assert.deepEqual(await run({ min: { value: 3 } }, "1"), { ok: false, error: "Minimum 3" }); // { value } alone

    let reply = { valid: false, message: "taken" };
    globalThis.csrfToken = "t";
    globalThis.fetch = async () => new Response(JSON.stringify({ success: true, data: reply }), { headers: { "content-type": "application/json" } });
    assert.deepEqual(await run({ async: { url: "/check" } }, "x"), { ok: false, error: "taken" });
    reply = { valid: true };
    assert.deepEqual(await run({ async: { url: "/check" } }, "x"), { ok: true, error: undefined });
    globalThis.fetch = async () => new Response("boom", { status: 500, statusText: "boom" });
    assert.deepEqual(await run({ async: { url: "/check" } }, "x"), { ok: false, error: "Validation failed" });
    delete globalThis.fetch;
    delete globalThis.csrfToken;
});

test("validateForm clears stale errors and reports every failing field by name", async () => {
    const grid = FFTable({
        fields: [{ name: "a", validation: "required" }, { name: "b", validation: "required" }, { name: "c" }],
        form: { pk: "a" },
        table: { deferLoading: true },
    });
    grid.init();
    grid.errors = { stale: "x" };
    assert.equal(await grid.validateForm(), false);
    assert.deepEqual(grid.errors, { a: "This field is required", b: "This field is required" });
    grid.data = { a: "1", b: "2" };
    assert.equal(await grid.validateForm(), true);
    assert.deepEqual(grid.errors, {});
});
