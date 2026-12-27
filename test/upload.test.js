import { test } from "node:test";
import assert from "node:assert/strict";
import { FFTable } from "../src/js/fftable.js";
import { decodeRows } from "../src/js/fetching.js";

globalThis.location = { search: "" };
globalThis.window = { addEventListener() {}, removeEventListener() {} };

test("uploadFile posts FormData to uploadUrl and lands the value in data", async () => {
    const posts = [];
    const realFetch = globalThis.fetch;
    const realCsrf = globalThis.csrfToken;
    globalThis.csrfToken = "t";
    globalThis.fetch = async (url, opts) => {
        posts.push({ url, body: opts.body });
        return new Response(JSON.stringify({ success: true, data: { name: "a.pdf", downloadkey: "k1" } }), { headers: { "content-type": "application/json" } });
    };
    const c = FFTable({});
    c.uploadUrl = "/upload";
    c.form = { csrf: "t" };
    c.data = {};
    let landed = null;
    c.UploadCallback = (data, section) => { landed = { data, section }; c.data[section] = data; };

    const fakeFile = { name: "a.pdf" };
    c.uploadFile({
        target: {
            files: [fakeFile],
            dataset: { description: "note", other: "x" },
        },
    });
    await new Promise((r) => setTimeout(r, 10));

    assert.equal(posts.length, 1);
    assert.equal(posts[0].url, "/upload");
    assert.ok(posts[0].body instanceof FormData);
    assert.equal(posts[0].body.get("section"), "note");
    assert.equal(posts[0].body.get("other"), "x");
    assert.deepEqual(landed, { data: { name: "a.pdf", downloadkey: "k1" }, section: "note" });
    assert.deepEqual(c.data.note, { name: "a.pdf", downloadkey: "k1" });

    globalThis.fetch = realFetch;
    globalThis.csrfToken = realCsrf;
});

test("an uploader column decodes an empty value as an empty descriptor, not a JSON error", () => {
    const c = FFTable({ fields: [{ name: "doc", type: "uploader" }], table: { deferLoading: true } });
    c.init();
    const [empty, absent, stored] = decodeRows(
        [{ doc: "" }, { doc: null }, { doc: '{"name":"a.pdf","downloadkey":"k1"}' }],
        c.fields,
    );
    assert.deepEqual(empty.doc, {}); // "" used to throw "Unexpected end of JSON input" and fail the whole page
    assert.deepEqual(absent.doc, {});
    assert.deepEqual(stored.doc, { name: "a.pdf", downloadkey: "k1" });
    assert.equal(c.table.formatter.doc(empty.doc), ""); // nothing to link to
    assert.match(c.table.formatter.doc(stored.doc), /^<a href="\/download\?downloadkey=k1"/);
});

test("uploadFile without a file or section is a no-op", async () => {
    const posts = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (u) => { posts.push(u); return new Response("{}"); };
    const c = FFTable({});
    c.uploadUrl = "/upload";
    c.uploadFile({ target: { files: [], dataset: { description: "note" } } });
    c.uploadFile({ target: { files: [{}], dataset: {} } });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(posts.length, 0);
    globalThis.fetch = realFetch;
});
