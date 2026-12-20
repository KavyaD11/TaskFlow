import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])"
].join(",");

export function useDialogFocus(active) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!active || !dialogRef.current) return;

    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const focusable = () => Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR));
    const initialFocus = dialog.querySelector("[data-dialog-initial-focus]") || focusable()[0] || dialog;
    initialFocus.focus();

    function trapTab(event) {
      if (event.key !== "Tab") return;

      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const activeIndex = items.indexOf(document.activeElement);
      if (event.shiftKey && activeIndex <= 0) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (activeIndex === -1 || activeIndex === items.length - 1)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", trapTab);
    return () => {
      document.removeEventListener("keydown", trapTab);
      if (typeof previousFocus?.focus === "function") previousFocus.focus();
    };
  }, [active]);

  return dialogRef;
}
