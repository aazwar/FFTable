// @ts-check

// functioning, valuing and alpining are called from template expressions. The
// grid exposes them on its component scope; the built IIFE also puts them on
// window for pages that call them in their own markup.

/** @param {unknown} f @returns {boolean} */
export const isFunction = (f) => Boolean(f && typeof f === "function");

/**
 * Wrap a function-or-constant: functions get the caller's arguments plus `b`
 * appended last; constants and null become functions returning themselves /
 * null. Lets templates accept both formatter functions and plain values.
 * Verbatim from the framework's util.js.
 * @param {((...args: any[]) => any) | null | undefined} a
 * @param {any} [b]
 * @returns {(...args: any[]) => any}
 */
export function functioning(a, b) {
    if (typeof a === "function") {
        return (...args) => a(...args, b);
    } else if (a === null || a === undefined) {
        return () => null;
    } else {
        return () => a;
    }
}

/**
 * Call `a` as a function with `b` first, or return `b` when `a` is a constant.
 * Verbatim from the framework's util.js.
 * @param {((b: any, ...args: any[]) => any) | any} a
 * @param {any} b
 * @param {any[]} args
 * @returns {any}
 */
export function valuing(a, b, ...args) {
    if (typeof a == "function") {
        return a(b, ...args);
    } else {
        return b;
    }
}

/**
 * Build a class/object map for Alpine class bindings: object args contribute
 * only their truthy entries, string args become `{ key: true }` flags.
 * Verbatim from the framework's util.js.
 * @param {...(Record<string, any> | string)} args
 * @returns {Record<string, any>}
 */
export function alpining(...args) {
    /** @type {Record<string, any>} */
    const result = {};
    args.forEach((arg) => {
        if (typeof arg === "object" && arg !== null) {
            Object.keys(arg).forEach((e) => {
                if (arg[e]) result[e] = arg[e];
            });
        } else {
            if (arg) result[arg] = true;
        }
    });
    return result;
}

/**
 * Parse option config into {value, label} items. Accepts an already-parsed
 * array (returned as-is), a pipe-separated string of plain values, or
 * "label#value" pairs.
 * Verbatim from the framework's util.js.
 * @param {string | {value: any, label: any}[] | null | undefined} option
 * @returns {{value: any, label: any}[]}
 */
export function ffOptions(option) {
    // plain strings are value=label pairs — without this the grid's
    // auto-formatter (.find(e => e.value == v)) matches nothing and the
    // cell renders empty even though the form select works
    if (Array.isArray(option))
        return option.some((e) => typeof e === "string")
            ? option.map((e) => (typeof e === "string" ? { value: e, label: e } : e))
            : option;
    if (!option) return [];
    let opts = option.split("|");
    if (opts[0].match(/#/)) {
        return opts.map((e) => {
            let [label, value] = e.split("#", 2);
            return { label, value };
        });
    } else {
        return opts.map((e) => ({ value: e, label: e }));
    }
}

/**
 * HTML-escape a value for safe interpolation into markup; null/undefined
 * become an empty string.
 * Verbatim from the framework's util.js.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
    /** @type {Record<string, string>} */
    const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "").replace(/[&<>"']/g, (c) => MAP[c]);
}
/**
 * Trigger a client-side file download of a Blob. Native replacement for the
 * FileSaver.js dependency the framework bundled: create + click + remove an
 * anchor, then revoke the object URL a tick later (Safari revokes too early
 * otherwise). DOM glue — exercised by the demo page, not unit-tested.
 * @param {Blob} blob
 * @param {string} filename
 */
export function saveAs(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/**
 * Fill a `[data-fftable]` placeholder with the grid template. An inline
 * `<template>` inside the placeholder wins — the page's own markup, bound to
 * the same component API — otherwise the shipped template fills it. Shared by
 * both entry points (script tag + `mount()`), including the id handoff.
 * @param {HTMLElement} el
 * @param {string} fallbackHtml
 */
export function injectTemplate(el, fallbackHtml) {
    const tpl = el.querySelector(":scope > template");
    el.innerHTML = tpl ? tpl.innerHTML : fallbackHtml;
    // the template's scroll container takes over the placeholder's id via
    // x-bind — strip it here so the document never carries it twice
    // (querySelector('#id') must reach the live grid, not the shell).
    if (el.id) el.removeAttribute("id");
}
