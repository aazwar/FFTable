// Entry for the no-build IIFE bundle (demo pages, CDN users). Exposes the
// component and the helpers that Alpine template expressions resolve via the
// window scope. ESM consumers import from fftable.js directly instead.
import { FFTable, registerFFDirectives } from "./fftable.js";
import { messages } from "./i18n.js";
import { alpining, functioning, valuing } from "./util.js";
import { popupDialog, popupError, popupInfo, popupWarning, showPopup } from "./dialog.js";
import tableHtml from "../templates/table.html";

window.FFTable = FFTable;
// x-ff-html (the CSP-safe x-html replacement) must exist before Alpine
// compiles anything: register on an already-loaded Alpine, and on
// alpine:init for the deferred CDN script order.
if (window.Alpine) registerFFDirectives(window.Alpine);
document.addEventListener("alpine:init", () => registerFFDirectives(window.Alpine));
// ESM consumers import { messages } instead; this is the script-tag path
FFTable.messages = messages;
// template-expression helpers (phase-2 templates call these directly).
// Identity wrappers, NOT the raw functions: the CSP Alpine build rejects any
// resolved value that is identical to a window property, and the component
// carries these same references — sharing identity would make every grid
// cell expression throw "Accessing global variables" on a CSP build.
window.functioning = (...args) => functioning(...args);
window.valuing = (...args) => valuing(...args);
window.alpining = (...args) => alpining(...args);
// dialogs, callable from template expressions too
window.popupDialog = popupDialog;
window.popupError = popupError;
window.popupInfo = popupInfo;
window.popupWarning = popupWarning;
window.showPopup = showPopup;

// Inject the grid template into placeholders before Alpine compiles. The
// script may sit in <head>, so wait for parsed-but-not-yet-deferred-scripts
// ("interactive") — deferred Alpine only starts at DOMContentLoaded, after
// this injection.
function injectTemplates() {
    for (const el of document.querySelectorAll("[data-fftable]")) {
        el.innerHTML = tableHtml;
        // the template's scroll container takes over the placeholder's id via
        // x-bind — strip it here so the document never carries it twice
        // (querySelector('#id') must reach the live grid, not the shell).
        if (el.id) {
            el.removeAttribute("id");
        }
    }
}
if (document.readyState === "loading") {
    document.addEventListener(
        "readystatechange",
        () => document.readyState !== "loading" && injectTemplates(),
        { once: true },
    );
} else {
    injectTemplates();
}
