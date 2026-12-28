"use strict";

// The React component for FFTable: a thin island around mount() (ROADMAP:
// wrapper island per-framework). Props are the whole settings object — the
// callbacks it already carries are the events; changes remount (mount() tears
// the previous grid down first — the tested master-change flow); the ref
// receives the live component for imperative calls. The package root stays
// external in the build, so "." and "./react" share one core copy (one mount
// sequence, one started flag); react and alpinejs resolve to the consumer's
// runtime.
import { createElement, forwardRef, useEffect, useRef } from "react";
import { mount, unmount } from "@aazwar/fftable";

// Settings identity is never stable across parent renders; the serialized form
// is the remount key. Functions are invisible to JSON.stringify on purpose: a
// re-render that only re-creates closures must not tear the grid down. Keep
// callbacks stable (or read latest state through the ref) — a changed callback
// on unchanged data is not picked up. shortcut: no per-callback diffing, add it
// if a consumer hits a stale-callback bug.
export default forwardRef(function FFTable({ settings, extend }, ref) {
    const elRef = useRef(null);
    const gridRef = useRef(null);
    const key = JSON.stringify(settings ?? {});
    useEffect(() => {
        // React detaches refs (elRef.current = null) before passive cleanups
        // run on unmount — capture the element while it is still attached.
        const el = elRef.current;
        gridRef.current = mount(el, settings, { extend });
        if (ref && typeof ref === "object") ref.current = gridRef.current;
        else if (typeof ref === "function") ref(gridRef.current);
        return () => {
            unmount(el);
            gridRef.current = null;
            if (ref && typeof ref === "object") ref.current = null;
            else if (typeof ref === "function") ref(null);
        };
    }, [key]);
    // mount() moves the placeholder id onto the grid's scroll container
    return createElement("div", { id: settings?.table?.containerId, ref: elRef });
});
