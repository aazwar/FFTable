import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv, toJson, toXlsHtml } from "../src/js/exporting.js";

// Characterization tests (phase 0): pin the export builders. The builders
// come from the PHP fork (saveCsv / saveJson / saveExcel); CSV escaping and
// the BOM deliberately diverge from the fork so Excel opens the files right.

// --- toCsv ---

test("toCsv: headers and values, one line per row", () => {
    const csv = toCsv(["Nama", "Umur"], ["name", "age"], [
        { name: "Ali", age: 30 },
    ]);
    assert.equal(csv, '\uFEFF"Nama","Umur"\n"Ali",30');
});

test("toCsv: commas and quotes survive inside quotes", () => {
    const csv = toCsv(["T"], ["v"], [{ v: 'a,b "c" d' }]);
    assert.equal(csv, '\uFEFF"T"\n"a,b ""c"" d"');
});

test("toCsv: newline inside a value stays quoted", () => {
    const csv = toCsv(["T"], ["v"], [{ v: "baris1\nbaris2" }]);
    // the inner newline is a real newline inside the quotes (Excel: multi-line cell)
    assert.equal(csv, '\uFEFF"T"\n"baris1\nbaris2"');
});

test("toCsv: null becomes the literal text null (inherited quirk)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: null }]);
    assert.equal(csv, '\uFEFF"T"\nnull');
});

test("toCsv: undefined becomes an empty field (inherited quirk)", () => {
    const csv = toCsv(["T"], ["v"], [{ other: 1 }]);
    assert.equal(csv, '\uFEFF"T"\n');
});

test("toCsv: numbers are not quoted", () => {
    const csv = toCsv(["A", "B"], ["a", "b"], [{ a: 1, b: 2.5 }]);
    assert.equal(csv, '\uFEFF"A","B"\n1,2.5');
});

test("toCsv: cells starting with = + @ get a leading apostrophe (Excel formula guard)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: '=HYPERLINK("http://evil.tld";"Hadiah")' }]);
    assert.equal(csv, '\uFEFF"T"\n"\'=HYPERLINK(""http://evil.tld"";""Hadiah"")"');
});

test("toCsv: strings starting with -, a tab or a CR are guarded too (DDE call, smuggled formula)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: "-2+3+cmd|' /C calc'!A0" }, { v: "\t=1+1" }, { v: "\r=1+1" }, { v: "-45000" }]);
    assert.equal(csv, '\uFEFF"T"\n"\'-2+3+cmd|\' /C calc\'!A0"\n"\'\t=1+1"\n"\'\r=1+1"\n"\'-45000"');
});

test("toCsv: negative numbers are not guarded or quoted", () => {
    const csv = toCsv(["T"], ["v"], [{ v: -45000 }]);
    assert.equal(csv, '\uFEFF"T"\n-45000');
});

test("toCsv: object values become quoted JSON (no column shift)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: { a: 1 } }]);
    assert.equal(csv, '\uFEFF"T"\n"{""a"":1}"');
});

test("toCsv: document starts with a UTF-8 BOM (Excel charset detection)", () => {
    const csv = toCsv(["T"], ["v"], [{ v: "Müller GmbH" }]);
    assert.equal(csv.charCodeAt(0), 0xfeff);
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
        "\uFEFF<table><thead><tr><th>Nama</th></tr></thead><tbody><tr><td>a&lt;b&gt;&amp;c</td></tr></tbody></table>",
    );
});

test("toXlsHtml: null and undefined become empty cells", () => {
    const html = toXlsHtml(["A", "B"], ["a", "b"], [{ a: null }]);
    assert.equal(html, "\uFEFF<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td></td><td></td></tr></tbody></table>");
});

test("toXlsHtml: numbers render as-is", () => {
    const html = toXlsHtml(["A"], ["a"], [{ a: 42 }]);
    assert.equal(html, "\uFEFF<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>42</td></tr></tbody></table>");
});
