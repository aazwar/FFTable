// src/js/react.js
import { createElement, forwardRef, useEffect, useRef } from "react";
import { mount, unmount } from "@aazwar/fftable";
var react_default = forwardRef(function FFTable({ settings, extend }, ref) {
  const elRef = useRef(null);
  const gridRef = useRef(null);
  const key = JSON.stringify(settings ?? {});
  useEffect(() => {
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
  return createElement("div", { id: settings?.table?.containerId, ref: elRef });
});
export {
  react_default as default
};
