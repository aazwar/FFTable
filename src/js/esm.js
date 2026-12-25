"use strict";

// Public ESM entry: the component plus the i18n dictionary, so bundler
// consumers can do `import { messages } from "@aazwar/fftable"`.
// The script-tag path (browser.js) attaches the same object to window.FFTable.
export { FFTable } from "./fftable.js";
// canonical option-list parser ("Label#value|…" / "a|b" / arrays) — shared by
// the grid auto-formatter and Pro's form generator
export { ffOptions } from "./util.js";
export { messages } from "./i18n.js";
// Popup + modal API, so bundler and Pro consumers get dialogs without the
// script-tag globals.
export { showPopup, popupDialog, popupError, popupInfo, popupWarning } from "./dialog.js";
