// Entry for the no-build IIFE bundle (demo pages, CDN users). Exposes the
// component and the helpers that Alpine template expressions resolve via the
// window scope. ESM consumers import from fftable.js directly instead.
import { FFTable } from "./fftable.js";
import { alpining, functioning, valuing } from "./util.js";
import { popupDialog, popupError, popupInfo, popupWarning, showPopup } from "./dialog.js";

window.FFTable = FFTable;
// template-expression helpers (phase-2 templates call these directly)
window.functioning = functioning;
window.valuing = valuing;
window.alpining = alpining;
// dialogs, callable from template expressions too
window.popupDialog = popupDialog;
window.popupError = popupError;
window.popupInfo = popupInfo;
window.popupWarning = popupWarning;
window.showPopup = showPopup;
