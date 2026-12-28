import { RefObject, useCallback, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const GLYPHS = "アカサタナハマヤラワ01<>/#$%&*";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * The prototype's text scramble: each character resolves from random glyphs, left to right, and the
 * element always ends on its original text. `onView` runs it once when 60% of the element is visible.
 */
export function useScramble<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { onView = false }: { onView?: boolean } = {}
) {
  const reduce = usePrefersReducedMotion();
  const busy = useRef(false);

  const scramble = useCallback(() => {
    const el = ref.current;
    // Read live, as the prototype does: during hydration the hook still reports the server value.
    if (!el || busy.current || matchMedia(REDUCED_MOTION).matches) return;
    const final = el.dataset.final ?? (el.dataset.final = el.textContent ?? "");
    busy.current = true;
    let frame = 0;
    const tick = () => {
      el.textContent = final
        .split("")
        .map((char, i) =>
          char === " "
            ? " "
            : i < frame / 2
            ? char
            : GLYPHS[(Math.random() * GLYPHS.length) | 0]
        )
        .join("");
      frame += 1;
      if (frame < final.length * 2 + 4) requestAnimationFrame(tick);
      else {
        el.textContent = final;
        busy.current = false;
      }
    };
    tick();
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!onView || !el || reduce) return;
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            scramble();
            seen.unobserve(entry.target);
          }
        }),
      { threshold: 0.6 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [onView, ref, reduce, scramble]);

  return scramble;
}
