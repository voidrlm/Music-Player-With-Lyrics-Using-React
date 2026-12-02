import { useEffect, useRef } from "react";

/** Global shortcuts; ignored while typing in a form field. */
export function useKeyboardShortcuts(bindings) {
  const ref = useRef(bindings);
  ref.current = bindings;

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
      if (tag === "INPUT" && e.target.type !== "range") return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const fn = ref.current[key];
      if (!fn) return;
      // Range inputs use arrows themselves; let them, except for our seek keys.
      if (tag === "INPUT" && key.startsWith("Arrow")) return;
      e.preventDefault();
      fn(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
