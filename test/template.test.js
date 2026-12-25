import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { translate } from "../src/js/i18n.js";

const table = readFileSync(
    new URL("../src/templates/table.html", import.meta.url),
    "utf8",
);

test("grid template carries no server-framework residue", () => {
    for (const residue of ["<include", "{{ t(", "}}", "@BASE", "f3:", "<x-"]) {
        assert.ok(!table.includes(residue), `residue found: ${residue}`);
    }
});

test("toolbar and filter markup is wired to component state", () => {
    assert.ok(table.includes('x-show="table.showToolbar"'));
    assert.ok(table.includes("saveCsv()"));
    assert.ok(table.includes("saveExcel()"));
    assert.ok(table.includes("saveJson()"));
    assert.ok(table.includes("saveCsvSelected()"));
    assert.ok(table.includes('x-on:input.debounce="doSearch()"'));
    assert.ok(table.includes('x-show="table.showFilter"'));
    assert.ok(table.includes('x-for="(field, index) in params.filter"'));
});

test("grid template drives rows and columns from component state", () => {
    assert.ok(table.includes('x-for="(row, idx) in rows"'));
    assert.ok(table.includes('x-for="(col, index) in cols"'));
    assert.ok(table.includes('x-bind:id="table.containerId"'));
});

test("template strings call the component t() helper", () => {
    assert.ok(table.includes(`t('table.retry')`));
    assert.ok(table.includes(`t('table.no_data')`));
});

test("translate: locale lookup, english fallback, key fallback", () => {
    assert.equal(translate("table.retry", "id"), "Coba Lagi");
    assert.equal(translate("table.retry"), "Retry");
    assert.equal(translate("table.showing", "id"), "Menampilkan");
    assert.equal(translate("table.missing", "id"), "table.missing");
});

test("rowClass result is applied to the tr, calling through valuing", () => {
    // the tr binds an array: the state object + the rowClass result as its own
    // class entry. valuing() calls functions, returns strings untouched.
    const lines = table.split("\n");
    const i = lines.findIndex((l) => l.includes("!valuing(table.rowClass, idx, row)"));
    assert.ok(i > 3 && lines[i - 3].includes('x-bind:class="['), "tr class binding uses the array form");
    assert.equal(lines[i + 4]?.trim(), "valuing(table.rowClass, idx, row),", "rowClass result is its own class entry");
    assert.ok(!table.includes("rowClass?.("));
    assert.ok(!table.includes("functioning(table.rowClass) ||"));
});
