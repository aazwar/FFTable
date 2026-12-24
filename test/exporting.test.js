import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv, toJson, toXlsHtml } from "../src/js/exporting.js";

// Characterization tests (phase 0): pin the export builders exactly as
// inherited from the PHP fork (saveCsv / saveJson / saveExcel).

// --- toCsv ---

test("toCsv: headers and values, one line per row", () => {
    const csv = toCsv(["Nama", "Umur"], ["name", "age"], [
        { name: "Ali", age: 30 },
    ]);
    assert.equal(csv, '"Nama","Umur"\n"Ali",30');
});

test("toCsv: commas and quotes survive inside quotes", () => {
    const csv = toCsv(["T"], ["v"], [{ v: 'a,b "c" d' }]);
    assert.equal(csv, '"T"\n"a,b \\"c\\" d"');
});

test("toCsv: newline inside a value stays quoted", () => {
    const csv = toCsv(["T"], ["v"], [{ v: "baris1\nbaris2" }]);
    assert.equal(csv, '"T"\n"baris1\\nbaris2"');
});

test("toCsv: null becomes the literal text null (inherited quirk)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: null }]);
    assert.equal(csv, '"T"\nnull');
});

test("toCsv: undefined becomes an empty field (inherited quirk)", () => {
    const csv = toCsv(["T"], ["v"], [{ other: 1 }]);
    assert.equal(csv, '"T"\n');
});

test("toCsv: numbers are not quoted", () => {
    const csv = toCsv(["A", "B"], ["a", "b"], [{ a: 1, b: 2.5 }]);
    assert.equal(csv, '"A","B"\n1,2.5');
});

// --- toJson ---

test("toJson: objects keyed by column captions", () => {
    const data = toJson(["Nama", "Umur"], ["name", "age"], [
        { name: "Ali", age: 30 },
    ]);
    assert.deepEqual(data, [{ Nama: "Ali", Umur: 30 }]);
});

test("toJson: missing caption falls back to the column key", () => {
    const data = toJson(["Nama", ""], ["name", "age"], [
        { name: "Ali", age: 30 },
    ]);
    assert.deepEqual(data, [{ Nama: "Ali", age: 30 }]);
});

// --- toXlsHtml ---

test("toXlsHtml: HTML table with escaped headers and cells", () => {
    const html = toXlsHtml(["Nama"], ["name"], [{ name: "a<b>&c" }]);
    assert.equal(
        html,
        "<table><thead><tr><th>Nama</th></tr></thead><tbody><tr><td>a&lt;b&gt;&amp;c</td></tr></tbody></table>",
    );
});

test("toXlsHtml: null and undefined become empty cells", () => {
    const html = toXlsHtml(["A", "B"], ["a", "b"], [{ a: null }]);
    assert.equal(html, "<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td></td><td></td></tr></tbody></table>");
});

test("toXlsHtml: numbers render as-is", () => {
    const html = toXlsHtml(["A"], ["a"], [{ a: 42 }]);
    assert.equal(html, "<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>42</td></tr></tbody></table>");
});
