// @ts-check

// Replaces the framework's server-partial popup system (popup.html /
// Popup.cshtml + popupModal Alpine component): one native <dialog>, no
// Alpine, no focus-trap hand-rolling — showModal() traps focus and Escape
// natively. Every wrapper resolves a promise: true on the OK button, false
// on Cancel, undefined on Escape. Legacy callback arguments keep working.
// popupError/popupInfo are also called from template expressions; the built
// IIFE must expose the dialog globals for that.
//
// Not ported from the framework: dialog input rendering (inputs/renderInput,
// unused by FFTable) and the hand-rolled focus trap.

/** @type {Record<string, string>} */
const ICONS = {
    info: `<svg class="mx-auto text-blue-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    warning: `<svg class="mx-auto text-amber-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
    error: `<svg class="mx-auto text-red-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
    confirm: `<svg class="mx-auto text-neutral-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
};

/** @type {HTMLDialogElement | null} */
let dialog = null;

/**
 * A dialog button definition; `onclick` receives a `{close}` controller as
 * `this`, matching the framework contract.
 * @typedef {object} DialogButton
 * @property {string} title
 * @property {string} [type]
 * @property {(this: { close(value?: string): void }) => void} [onclick]
 */

/**
 * Open the shared dialog. Buttons: either a legacy `buttons` array (with
 * onclick closures receiving a `{close}` controller as `this`, matching the
 * framework contract) or the standard OK/Cancel pair built from
 * `okTitle`/`cancelTitle`; a provided `onOk` runs before closing.
 * @param {{ title?: string, message?: string, type?: string, okTitle?: string,
 *           cancelTitle?: string, align?: string,
 *           buttons?: DialogButton[],
 *           onOk?: (values?: any) => void }} opts
 * @returns {Promise<boolean | string | undefined>}
 */
function openDialog(opts) {
    return new Promise((resolve) => {
        let el = dialog;
        if (!el) {
            el = /** @type {HTMLDialogElement} */ (document.createElement("dialog"));
            el.id = "ff-dialog";
            document.body.append(el);
            dialog = el;
        }

        const buttons =
            opts.buttons ??
            [
                { title: opts.okTitle ?? "Ok", type: "ok", onclick: opts.onOk },
                ...(opts.cancelTitle
                    ? [{ title: opts.cancelTitle, type: "cancel" }]
                    : []),
            ];

        el.innerHTML = `
            <div class="m-auto w-full max-w-md rounded-lg bg-white p-6 text-center shadow-xl dark:bg-neutral-800">
                ${ICONS[opts.type ?? "info"] ?? ""}
                <h3 class="py-2 text-xl font-bold text-neutral-700 dark:text-neutral-200">${opts.title ?? ""}</h3>
                <ul class="mx-2 mb-5 w-full list-disc text-start text-sm font-normal text-neutral-600 dark:text-neutral-300 ${opts.align === "center" ? "text-center" : ""}">${opts.message ?? ""}</ul>
                <div class="mb-4 flex justify-center gap-2">
                    ${buttons
                        .map(
                            (b, i) => `
                        <button type="button" data-ff-button="${i}" class="min-w-24 rounded-md border border-neutral-200 px-4 py-2 text-sm ${
                            b.type === "ok"
                                ? "bg-blue-600 text-white hover:bg-blue-500"
                                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"
                        }">${b.title}</button>`,
                        )
                        .join("")}
                </div>
            </div>`;

        /** @type {{ close(value?: string): void }} */
        const ctrl = {
            close(value) {
                el.close(value === undefined ? "" : value);
            },
        };

        el.querySelectorAll("button[data-ff-button]").forEach((btn) => {
            const def = buttons[Number(btn.getAttribute("data-ff-button"))];
            btn.addEventListener("click", () => {
                if (typeof def.onclick === "function") {
                    // Legacy contract: onclick runs with the controller as `this`.
                    def.onclick.call(ctrl);
                }
                if (!el.open) return;
                ctrl.close(def.type === "ok" ? "ok" : "cancel");
            });
        });

        el.addEventListener(
            "close",
            () => {
                const value = el.returnValue;
                resolve(value === "ok" ? true : value === "cancel" ? false : value || undefined);
            },
            { once: true },
        );

        el.showModal();
    });
}

/**
 * General popup, matching the framework contract: `opt.buttons` carry onclick
 * closures; without them a single Ok button closes the dialog.
 * @param {{ title?: string, message?: string, type?: string,
 *           buttons?: DialogButton[],
 *           align?: string }} opt
 * @returns {Promise<boolean | string | undefined>}
 */
export function showPopup(opt) {
    return openDialog(opt);
}

/**
 * Confirm dialog. Resolves true on Ok (after calling `onOk`), false on
 * Cancel, undefined on Escape. The legacy `inputs` parameter is accepted for
 * signature compatibility but ignored.
 * @param {string} title
 * @param {string} message
 * @param {((values?: any) => void)} [onOk]
 * @param {any[]} [_inputs] - accepted, ignored
 * @returns {Promise<boolean | undefined>}
 */
export function popupDialog(title, message, onOk, _inputs) {
    return /** @type {Promise<boolean | undefined>} */ (
        openDialog({
            title: title || "Konfirmasi",
            message,
            type: "confirm",
            okTitle: "Ok",
            cancelTitle: "Cancel",
            onOk,
        })
    );
}

/**
 * Render the message for error/warning/info popups: strings pass through,
 * the http error object renders its `message` (its `toString` contract).
 * @param {any} message
 * @returns {string}
 */
function renderMessage(message) {
    if (message && typeof message === "object") return message.message ?? "";
    return message ?? "";
}

/**
 * Shared body for popupError / popupWarning / popupInfo.
 * @param {string} type
 * @param {string} fallbackTitle
 * @param {any} message
 * @param {string} [title]
 * @param {((values?: any) => void)} [onOk]
 * @returns {Promise<boolean | undefined>}
 */
function notice(type, fallbackTitle, message, title, onOk) {
    return /** @type {Promise<boolean | undefined>} */ (
        openDialog({
            title: title || fallbackTitle,
            message: renderMessage(message),
            type,
            okTitle: type === "error" ? "Ok" : "Ok",
            onOk,
        })
    );
}

/**
 * Error popup. `message` may be a string or the http error object.
 * @param {any} message
 * @param {string} [title]
 * @param {((values?: any) => void)} [onOk]
 * @returns {Promise<boolean | undefined>}
 */
export function popupError(message, title, onOk) {
    return notice("error", "Error", message, title, onOk);
}

/**
 * Warning popup.
 * @param {any} message
 * @param {string} [title]
 * @param {((values?: any) => void)} [onOk]
 * @returns {Promise<boolean | undefined>}
 */
export function popupWarning(message, title, onOk) {
    return notice("warning", "Warning", message, title, onOk);
}

/**
 * Info popup.
 * @param {any} message
 * @param {string} [title]
 * @param {((values?: any) => void)} [onOk]
 * @returns {Promise<boolean | undefined>}
 */
export function popupInfo(message, title, onOk) {
    return notice("info", "Information", message, title, onOk);
}
