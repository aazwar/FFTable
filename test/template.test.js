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
    // export menu items dispatch through the CSP-safe component methods,
    // which honor table.actions.* overrides and close the dropdown
    assert.ok(table.includes('x-on:click="exportCsv()"'));
    assert.ok(table.includes('x-on:click="exportExcel()"'));
    assert.ok(table.includes('x-on:click="exportJson()"'));
    assert.ok(table.includes('x-on:click="exportCsvSelected()"'));
    assert.ok(table.includes('x-on:input.debounce="doSearch()"'));
    assert.ok(table.includes('x-show="table.showFilter"'));
    assert.ok(table.includes('x-for="(field, index) in params.filter"'));
});

test("grid template drives rows and columns from component state", () => {
    assert.ok(table.includes('x-for="group in rowGroups"'));
    assert.ok(table.includes('x-for="r in group.rows"'));
    assert.ok(table.includes('x-for="(col, index) in cols"'));
    assert.ok(table.includes('x-bind:id="table.containerId"'));
});

test("a header sorts as a whole: its click is delegated, nothing inside toggles on its own", () => {
    // one click, one toggle — the sort icon stays the keyboard target, its click bubbles to the th
    assert.ok(table.includes('x-on:click="headerClick($event, col)"'));
    assert.ok(!table.includes('x-on:click="doSort('));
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

test("tr delegates its class to the rowClasses() component method", () => {
    // Alpine stringifies arrays, so the row class binding must stay a plain
    // method call; the class logic itself is unit-tested in JS.
    const line = table.split("\n").find((l) => l.includes("rowClass"));
    assert.equal(line.trim(), 'x-bind:class="rowClasses(r.idx, r.row)"');
    assert.ok(!table.includes("rowClass?.("));
});

test("inline edit seam: dblclick hook + editor gated on state.editingCell", () => {
    // the td delegates to optional inline-edit hooks (Pro provides them;
    // core-only installs render dead markup that never matches) through the
    // CSP-safe component methods; the editing gate lives in editingOff()
    const src = readFileSync(new URL("../src/js/fftable.js", import.meta.url), "utf8");
    assert.ok(table.includes('x-on:dblclick="inlineEditStart(r, col)"'));
    assert.ok(src.includes("this.state.editingCell && this.state.editingCell.key === r.idx + \":\" + col"));
    assert.ok(src.includes("this.startInlineEdit?.("));
    // editor inputs commit/cancel through the optional hooks too
    assert.ok(src.includes("this.commitInlineEdit?.("));
    assert.ok(src.includes("this.cancelInlineEdit?.()"));
});

test("every method the template calls exists on the component", async () => {
    globalThis.window = { addEventListener() {}, removeEventListener() {} };
    globalThis.location = { search: "" };
    const { FFTable } = await import("../src/js/fftable.js");
    const grid = FFTable({ fields: [{ name: "id", title: "ID" }], form: { pk: "id" }, table: { deferLoading: true } });
    grid.init();
    // a name called in an expression — `name(`, not after a member access;
    // `name?.(` is a Pro hook the core may legitimately lack
    const called = new Set();
    for (const m of table.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\??\(/g)) {
        if (!m[0].includes("?.(")) called.add(m[1]);
    }
    const globals = new Set(["Boolean", "String", "Number", "Math", "Object", "Array", "JSON", "Date", "parseInt", "parseFloat", "isNaN", "$nextTick"]);
    const missing = [...called].filter((name) => !globals.has(name) && typeof grid[name] !== "function");
    assert.deepEqual(missing, []); // Alpine fails these silently at runtime
    assert.ok(called.size > 30, `the scan read ${called.size} names`);
});

test("print polish: toolbar and pager hide on print (pdf via browser)", () => {
    const toolbar = table.split("\n").find((l) => l.includes("justify-between gap-3 border-b"));
    const pager = table.split("\n").find((l) => l.includes("-space-x-px bg-white"));
    assert.ok(toolbar?.includes("print:hidden"), "toolbar hidden on print");
    assert.ok(pager?.includes("print:hidden"), "pager hidden on print");
    const footer = table.split("\n").find((l) => l.includes("flex flex-col gap-4 pt-4"));
    assert.ok(footer?.includes("print:hidden"), "footer hidden on print");
    // the preset print layer is the actual data-loss fix (columns fell off the
    // sheet); deleting it must fail CI, not wait for a manual print
    const preset = readFileSync(new URL("../src/css/preset.css", import.meta.url), "utf8");
    const printBlock = preset.match(/@media print \{([\s\S]*)\}/)?.[1] ?? "";
    assert.match(printBlock, /table-layout: auto !important/, "print must relax the fixed layout so columns fit the sheet");
    assert.match(printBlock, /\.printable col \{\s*width: auto !important/, "print must relax runtime px col widths");
    assert.match(printBlock, /position: static !important/, "print must drop sticky positioning");
    assert.match(printBlock, /box-shadow: none !important/, "print must drop sticky shadows");
    // a title only prints when the page names one
    const title = table.split("\n").find((l) => l.includes("print:block") && l.includes("my-2"));
    assert.match(title ?? "", /x-show="form\.printTitle \|\| form\.object"/, "untitled grids must not print a generic Table heading");
});
