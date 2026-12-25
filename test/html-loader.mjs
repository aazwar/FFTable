// Node ESM hook: import .html files as default-exported text (mirrors the
// esbuild --loader:.html=text used by the builds). Registered by
// register-html.mjs in the test script.
import { readFile } from "node:fs/promises";

export async function resolve(specifier, context, next) {
    if (specifier.endsWith(".html")) {
        return { shortCircuit: true, url: new URL(specifier, context.parentURL).href };
    }
    return next(specifier, context);
}

export async function load(url, context, next) {
    if (url.endsWith(".html")) {
        const source = await readFile(new URL(url).pathname, "utf8");
        return { format: "module", shortCircuit: true, source: `export default ${JSON.stringify(source)};` };
    }
    return next(url, context);
}
