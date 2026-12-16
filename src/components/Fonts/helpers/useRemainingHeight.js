import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * Height available from el's top edge to the bottom of the window.
 * Recalculates on window resize and when anything above it changes size.
 */
export default function useRemainingHeight(
  el,
  { bottomGap = 24, min = 160 } = {},
) {
  const [height, setHeight] = useState(null);
  const scheduleRef = useRef(() => {});
  const outerMuiVerticalPadding = 48;

  useLayoutEffect(() => {
    if (!el) return undefined;

    const update = () => {
      const top = el.getBoundingClientRect().top;
      setHeight(
        Math.max(
          min,
          Math.floor(
            window.innerHeight - top - bottomGap - outerMuiVerticalPadding,
          ),
        ),
      );
    };
    let frame = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    scheduleRef.current = scheduleUpdate;

    update();
    window.addEventListener("resize", scheduleUpdate);
    // ...keep any ResizeObserver you have; it's no longer the main trigger

    return () => {
      scheduleRef.current = () => {};
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", scheduleUpdate);
      // ...disconnect your observer if you kept it
    };
  }, [el, bottomGap, min]);

  // Stable function; safe to pass as a prop
  const recompute = useCallback(() => scheduleRef.current(), []);

  return [height, recompute];
}
