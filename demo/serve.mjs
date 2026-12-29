// Static server for the demo pages with a strict CSP header — no
// 'unsafe-eval' — so demo/csp.html proves the CSP-safe variant end to end
// in a real browser. Usage: node demo/serve.mjs [port]  (default 8899)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const port = Number(process.argv[2] || 8899);
const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
};
// script-src keeps 'unsafe-inline' (the demo's inline settings script) — the
// point this page proves is the ABSENCE of 'unsafe-eval'.
const csp =
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:";

createServer(async (req, res) => {
    try {
        const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
        const file = join(root, path === "/" ? "demo/index.html" : path);
        if (!file.startsWith(root)) throw new Error("traversal");
        const body = await readFile(file);
        res.writeHead(200, {
            "Content-Type": types[extname(file)] || "application/octet-stream",
            "Content-Security-Policy": csp,
        });
        res.end(body);
    } catch {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("not found");
    }
}).listen(port, () => console.log(`demo server on http://localhost:${port}/demo/csp.html`));
