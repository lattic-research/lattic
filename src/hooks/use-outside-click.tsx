import React, { useEffect } from "react";

/**
 * From Aceternity UI's Expandable Card demo. Two type-only changes from the source, needed for React 19 and this
 * project's lint rules: the ref may hold null (React 19's useRef<T>(null) type), and the callback/event are typed
 * instead of `Function` / `any`. Behaviour is unchanged.
 */
export const useOutsideClick = (
  ref: React.RefObject<HTMLDivElement | null>,
  callback: (event: MouseEvent | TouchEvent) => void,
) => {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      // DO NOTHING if the element being clicked is the target element or their children
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      callback(event);
    };

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, callback]);
};
