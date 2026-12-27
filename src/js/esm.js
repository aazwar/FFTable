"use strict";

// Public ESM entry: the component plus the i18n dictionary, so bundler
// consumers can do `import { messages } from "@aazwar/fftable"`.
// The script-tag path (browser.js) attaches the same object to window.FFTable.
// Alpine is a peer dependency and stays external in the build: the consumer's
// bundler resolves it to their own instance, so an Alpine app and these grids
// share one runtime.
// Named import: the CJS build's default is a namespace wrapper ({ Alpine }),
// the ESM build exports the same name — this resolves correctly in Node
// tests and in every bundler.
import { Alpine } from "alpinejs";
import tableHtml from "../templates/table.html";
import { FFTable, setAlpine } from "./fftable.js";
// canonical option-list parser ("Label#value|…" / "a|b" / arrays) — shared by
// the grid auto-formatter and Pro's form generator
export { ffOptions } from "./util.js";
export { messages } from "./i18n.js";
// Popup + modal API, so bundler and Pro consumers get dialogs without the
// script-tag globals.
export { showPopup, popupDialog, popupError, popupInfo, popupWarning } from "./dialog.js";
export { FFTable, setAlpine };

// The injected injection point: from here on the grid talks to this Alpine
// instance and window.Alpine becomes optional.
setAlpine(Alpine);
export { Alpine };

let mountSeq = 0;
let started = false;

/**
 * True when this Alpine instance has already initialized at least one
 * x-data root (Alpine stamps `_x_dataStack` on initialized roots). Calling
 * Alpine.start() again then re-runs initTree over the whole document and
 * double-initializes every app component — must not happen.
 */
function alpineIsRunning() {
  const root = document.querySelector("[x-data]");
  return root ? "_x_dataStack" in root : false;
}

/**
 * Mount a grid on a placeholder element without any script-tag entry or
 * window globals — the bundler/React/Vue path. Injects the grid markup,
 * registers the component under a unique per-grid Alpine.data name (two
 * mounts never overwrite each other), starts Alpine once (only when Alpine
 * is not already running — never call Alpine.start() yourself after using
 * mount, or the rescan re-initializes mounted grids) and scopes later
 * mounts ride Alpine's mutation observer. Remounting a live element tears
 * the previous grid down first (React StrictMode double-invoke safe).
 * Returns the
 * un-started component object; Alpine drives init()/afterConstruct() as
 * with any x-data component.
 * @param {HTMLElement} el - placeholder carrying [data-fftable]-style id config
 * @param {any} settings - the FFTable settings object
 */
export function mount(el, settings) {
  if (el.__fftableGrid) unmount(el); // StrictMode / route remounts
  const grid = FFTable(settings);
  el.__fftableGrid = grid;
  const name = `fftable_${++mountSeq}`;
  Alpine.data(name, () => grid);
  // With the mutation observer paused, nothing else initializes the injected
  // subtree. Unpaused, a node that arrives together with its x-data attribute
  // (insert + mount in one tick: onMounted, useLayoutEffect) is initialized
  // twice — once per record kind — and the second pass throws before the
  // template is ever bound.
  Alpine.mutateDom(() => {
    // script-tag placeholders carry data-fftable; the init-time proxy lookup
    // scans for it, so the mounted element self-identifies the same way
    el.setAttribute("data-fftable", "");
    el.setAttribute("x-data", name);
    el.innerHTML = tableHtml;
    // the template's scroll container takes over the placeholder id via x-bind
    if (el.id) el.removeAttribute("id");
  });
  // Alpine starts once for the whole page (start() initializes what exists
  // then); every later mount initializes its own subtree — never a restart,
  // which would re-run initTree over the whole document and double-initialize
  // every component already on it.
  if (!started && !alpineIsRunning()) {
    Alpine.start();
    started = true;
  } else {
    // A tick later: right after a teardown Alpine still marks the element's
    // old x-data for reconciliation (until the microtask queue drains) and
    // would fold this grid into the previous one's data instead of starting
    // its own. The identity check leaves a mount→unmount→mount sequence
    // (StrictMode) with exactly one init.
    queueMicrotask(() => {
      if (el.__fftableGrid === grid) Alpine.initTree(el);
    });
  }
  return grid;
}

/** Tear down one mounted grid (wrapper frameworks call this on unmount). */
export function unmount(el) {
  el.__fftableGrid?.cleanup?.(); // observers, listeners, grid counter
  delete el.__fftableGrid;
  // Unobserved like mount(): Alpine reads an attribute record when it
  // processes it, so a removal followed by a remount in one batch would read
  // as "x-data changed" and initialize the new grid a second time.
  Alpine.mutateDom(() => {
    Alpine.destroyTree(el);
    el.removeAttribute("x-data");
    el.innerHTML = "";
  });
}
