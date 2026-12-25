// Registers the .html-as-text loader for the node test run (builds use the
// esbuild text loader instead).
import { register } from "node:module";
import { pathToFileURL } from "node:url";

register("./html-loader.mjs", import.meta.url);
