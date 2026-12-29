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
import { Alpine as bundledAlpine } from "alpinejs";
import tableHtml from "../templates/table.html";
import { FFTable, setAlpine as setComponentAlpine, registerFFDirectives } from "./fftable.js";
import { injectTemplate } from "./util.js";
// canonical option-list parser ("Label#value|…" / "a|b" / arrays) — shared by
// the grid auto-formatter and Pro's form generator
export { ffOptions } from "./util.js";
export { messages } from "./i18n.js";
// Popup + modal API, so bundler and Pro consumers get dialogs without the
// script-tag globals.
export { showPopup, popupDialog, popupError, popupInfo, popupWarning } from "./dialog.js";
export { FFTable };

// The working Alpine instance. The bundled peer import is the default — the
// consumer's bundler/import map resolves it to their own copy so an Alpine
// app and these grids share one runtime — and setAlpine() swaps it for an
// instance the host already runs (Livewire's bundle, a script tag). mount()
// and unmount() follow the swap; window.Alpine becomes optional.
let Alpine = bundledAlpine;
export { Alpine }; // live binding: importers always see the working instance

/** Rebind every Alpine touchpoint (mount path + component runtime) to `alpine`. */
export function setAlpine(alpine) {
  Alpine = alpine;
  setComponentAlpine(alpine);
  registerFFDirectives(alpine);
}
setComponentAlpine(Alpine);
registerFFDirectives(Alpine);

let injectedNotStartedWarned = false;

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
 * @param {object} [options]
 * @param {(component: any) => any} [options.extend] patches the component before
 *   Alpine registers it — the hook the React wrapper and Pro's extendFFTable()
 *   ride. A patch applied to the returned component comes too late: whenever
 *   mount() starts Alpine itself, init() has already run inside this call, so a
 *   wrap around init() would wait for a second call that never comes.
 */
export function mount(el, settings, { extend = (component) => component } = {}) {
  if (el.__fftableGrid) unmount(el); // StrictMode / route remounts
  const grid = extend(FFTable(settings));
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
    // an inline <template> in the placeholder replaces the shipped markup
    injectTemplate(el, tableHtml);
  });
  // Alpine starts once for the whole page (start() initializes what exists
  // then); every later mount initializes its own subtree — never a restart,
  // which would re-run initTree over the whole document and double-initialize
  // every component already on it.
  if (!started && !alpineIsRunning()) {
    if (Alpine !== bundledAlpine) {
      // The consumer injected an instance: they own its lifecycle — their
      // script tag or framework bundle (Livewire) started it. Starting it
      // again here would re-run initTree over the whole document (Alpine
      // does not guard against that). If nothing actually bound the grid,
      // the instance was never started: say why, once.
      queueMicrotask(() => {
        if (el.__fftableGrid !== grid || "_x_dataStack" in el) return;
        if ("_x_marker" in el) {
          // The host's boot walked this node before it carried x-data (a
          // Livewire component subtree is server-rendered and stamped during
          // boot), so its observer and every later initTree skip it forever.
          // Clearing the stamp and binding explicitly is the only way in.
          delete el._x_marker;
          Alpine.initTree(el);
          return;
        }
        if (!injectedNotStartedWarned) {
          injectedNotStartedWarned = true;
          console.warn("fftable: the Alpine instance passed to setAlpine() has not started — start it yourself before mount() (a script-tag or framework Alpine starts itself)");
        }
      });
    } else {
      Alpine.start();
      started = true;
    }
  } else {
    // A tick later: the identity check leaves a mount→unmount→mount sequence
    // (StrictMode) with exactly one init. flushObserver() queues Alpine's own
    // onMutate replay AHEAD of this microtask, and the replay's x-data
    // attribute record runs the whole data handler — scope, magics, init.
    // Whether it beat this microtask is environment timing: in Chromium it
    // has, and a second initTree here re-defines the magics on the same
    // component ("Cannot redefine property: $nextTick") and corrupts the
    // deferred-directive queue — the React island's keyed remount froze the
    // tbody exactly there. In jsdom the replay lands too late to have bound.
    // Bind here only when the replay left no scope on the element.
    queueMicrotask(() => {
      if (el.__fftableGrid !== grid) return;
      if (el._x_dataStack?.length) return;
      if ("_x_marker" in el) delete el._x_marker;
      Alpine.initTree(el);
    });
  }
  // The imperative handle the consumer holds must REACH Alpine's reactivity:
  // template effects read the component through the bound scope proxy, so
  // writes to the raw factory product never trigger a re-render — the
  // documented `grid.params.search = …; grid.doSearch()` froze rows on screen
  // on every path (the React island's ref handle included). Forward every
  // access to the live scope proxy once the binding lands; before it (and
  // after this grid's unmount or replacement) the raw component answers.
  return new Proxy(grid, {
    get: (t, k) => Reflect.get(live() ?? t, k),
    set: (t, k, v) => Reflect.set(live() ?? t, k, v),
    has: (t, k) => k in (live() ?? t),
  });

  function live() {
    return el.__fftableGrid === grid ? el._x_dataStack?.[0] : undefined;
  }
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
