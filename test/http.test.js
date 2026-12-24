import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fetchData } from "../src/js/http.js";

// Transport characterization (phase 1): pin the wire format, CSRF handling,
// error fallbacks, and response envelope exactly as inherited from the
// framework's util.js. Uses the real global fetch hook with a fake.

/** @type {{ url: string, config: any }[]} */
let calls;
const realFetch = globalThis.fetch;

function fakeResponding(body, status = 200, statusText = "OK") {
    calls = [];
    globalThis.fetch = async (url, config) => {
        calls.push({ url, config });
        return new Response(body, { status, statusText });
    };
}

function fakeFailing() {
    calls = [];
    globalThis.fetch = async () => {
        throw new Error("network down");
    };
}

beforeEach(() => {
    globalThis.csrfToken = "tok-123";
});
afterEach(() => {
    globalThis.fetch = realFetch;
    delete globalThis.csrfToken;
});

// --- wire format ---

test("sends POST with JSON body, content type, and CSRF header", async () => {
    fakeResponding(JSON.stringify({ success: true, data: null }));
    await fetchData("/grid", { pos: 0, size: 30 });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "/grid");
    assert.equal(calls[0].config.method, "POST");
    assert.equal(calls[0].config.body, JSON.stringify({ pos: 0, size: 30 }));
    assert.equal(calls[0].config.headers["Content-Type"], "application/json");
    assert.equal(calls[0].config.headers["X-CSRF-TOKEN"], "tok-123");
});

test("explicit token argument wins over the global", async () => {
    fakeResponding(JSON.stringify({ success: true, data: null }));
    await fetchData("/grid", {}, true, "explicit-tok");
    assert.equal(calls[0].config.headers["X-CSRF-TOKEN"], "explicit-tok");
});

test("missing CSRF token rejects without sending anything", async () => {
    delete globalThis.csrfToken;
    fakeResponding("whatever");
    await assert.rejects(
        fetchData("/grid", {}),
        /CSRF token is missing; request was not sent/,
    );
    assert.equal(calls.length, 0);
});

test("FormData is passed as-is with the token field, no content type", async () => {
    fakeResponding(JSON.stringify({ success: true, data: null }));
    const fd = new FormData();
    fd.append("name", "abc");
    await fetchData("/upload", fd, false);
    assert.equal(calls[0].config.body, fd);
    assert.equal(calls[0].config.headers["Content-Type"], undefined);
    assert.equal(fd.get("__RequestVerificationToken"), "tok-123");
});

// --- response envelope ---

test("envelope success resolves with data", async () => {
    fakeResponding(JSON.stringify({ success: true, data: { rows: [1, 2] } }));
    assert.deepEqual(await fetchData("/grid", {}), { rows: [1, 2] });
});

test("envelope code rejects with status and text", async () => {
    fakeResponding(JSON.stringify({ code: 1, status: "Err", text: "detail" }));
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "Err<br/><br/>detail");
        return true;
    });
});

test("envelope failure rejects an error object with field errors", async () => {
    fakeResponding(
        JSON.stringify({ success: false, message: "m", data: { name: "required" } }),
    );
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e.message, "m");
        assert.deepEqual(e.errors, { name: "required" });
        assert.equal(e.toString(), "m");
        return true;
    });
});

test("envelope failure without message falls back to Request failed", async () => {
    fakeResponding(JSON.stringify({ success: false }));
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e.message, "Request failed");
        assert.equal(e.errors, null);
        return true;
    });
});

test("envelope failure with string data uses it as the message", async () => {
    fakeResponding(JSON.stringify({ success: false, data: "just text" }));
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e.message, "just text");
        return true;
    });
});

// --- non-JSON error fallbacks ---

test("401 text becomes the session message", async () => {
    fakeResponding("<html>login</html>", 401);
    await assert.rejects(fetchData("/grid", {}), /Unauthorized access/);
});

test("403 text becomes Access denied", async () => {
    fakeResponding("<html></html>", 403);
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "Access denied!");
        return true;
    });
});

test("400 antiforgery text becomes the CSRF message", async () => {
    fakeResponding("antiforgery token invalid", 400);
    await assert.rejects(fetchData("/grid", {}), /Invalid CSRF token/);
});

test("400 plain text becomes Bad request", async () => {
    fakeResponding("oops", 400);
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "Bad request: oops");
        return true;
    });
});

test("WAF page is recognized (inherited fallback)", async () => {
    fakeResponding("blocked... Your support ID is: 1234567", 502);
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "WAF rejection<br>Your support ID is: 1234567");
        return true;
    });
});

test("login page is recognized as session expiry", async () => {
    fakeResponding('<input name="password" id="password">', 302);
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "Session expired - please relogin");
        return true;
    });
});

test("plain Error: text passes through", async () => {
    fakeResponding("Error: something broke", 500);
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "Error: something broke");
        return true;
    });
});

test("unrecognized text falls back to status and statusText", async () => {
    fakeResponding("meh", 500, "Internal Server Error");
    await assert.rejects(fetchData("/grid", {}), (e) => {
        assert.equal(e, "500 - Internal Server Error");
        return true;
    });
});

test("network failure rejects with the fetch error", async () => {
    fakeFailing();
    await assert.rejects(fetchData("/grid", {}), { message: "network down" });
});
